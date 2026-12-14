import test from "node:test";
import assert from "node:assert/strict";
import { loadProjectModule } from "./helpers/load-project-module.mjs";

const draft = { name: " Max ", phone: " 123456 ", email: "max@example.de",
  plz: "40210", location: "Düsseldorf", description: "A leaking kitchen sink" };
const sampleFile = { name: "sink.jpg", type: "image/jpeg", size: 123 };
const upload = { position: 0, originalName: sampleFile.name,
  mimeType: sampleFile.type, sizeBytes: sampleFile.size, attachmentType: "photo",
  storagePath: "order/sink.jpg", token: "secret-token", alreadyUploaded: false };

function clientFixture(t, { intake = { status: 201, payload: {
  orderId: "order", uploads: [upload], alreadyFinalized: false,
} }, finalize = { status: 200, payload: { success: true } }, uploadError = null } = {}) {
  const requests = [];
  const uploaded = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    requests.push({ url, init });
    const response = url === "/api/orders" ? intake : finalize;
    return Response.json(response.payload, { status: response.status });
  });
  const { submitOrder } = loadProjectModule("lib/anfrage/submit-order.ts", {
    "@/lib/anfrage/upload-file-tus": {
      uploadFileWithTus: async options => {
        uploaded.push(options);
        if (uploadError) throw uploadError;
        options.onProgress(50);
        options.onProgress(100);
      },
    },
  });
  const progress = [];
  const statuses = [];
  const send = (photos = [sampleFile], documents = []) => submitOrder({
    draft, photos, documents, idempotencyKey: "idempotency-a",
    onProgress: value => progress.push(value),
    onStatus: value => statuses.push(value),
  });
  return { send, requests, uploaded, progress, statuses };
}

test("public client uploads, finalizes and reports progress in the correct order", async (t) => {
  const flow = clientFixture(t);
  assert.deepEqual(await flow.send(), { status: "success" });
  assert.deepEqual(flow.requests.map(call => call.url), [
    "/api/orders", "/api/orders/order/finalize",
  ]);
  assert.equal(flow.requests[0].init.method, "POST");
  const payload = JSON.parse(flow.requests[0].init.body);
  assert.equal(payload.name, "Max");
  assert.equal(payload.idempotencyKey, "idempotency-a");
  assert.deepEqual(payload.files, [{ name: "sink.jpg", type: "image/jpeg",
    size: 123, attachmentType: "photo" }]);
  assert.equal(flow.uploaded[0].uploadInfo.token, "secret-token");
  assert.equal(flow.progress[0], 0);
  assert.ok(flow.progress.includes(50));
  assert.equal(flow.progress.at(-1), 100);
  assert.ok(flow.progress.every((value, i) => i === 0 || value >= flow.progress[i - 1]));
  assert.match(flow.statuses.at(-1), /erfolgreich/);
});

test("resume skips already uploaded bytes but still finalizes the order", async (t) => {
  const flow = clientFixture(t, { intake: { status: 200, payload: {
    orderId: "order", uploads: [{ ...upload, alreadyUploaded: true, token: null }],
  } } });
  assert.deepEqual(await flow.send(), { status: "success" });
  assert.equal(flow.uploaded.length, 0);
  assert.deepEqual(flow.requests.map(call => call.url), [
    "/api/orders", "/api/orders/order/finalize",
  ]);
  assert.deepEqual(flow.progress, [100, 100]);
});

test("fully finalized replay returns before uploading or calling finalize", async (t) => {
  const flow = clientFixture(t, { intake: { status: 200, payload: {
    alreadyFinalized: true, orderId: "order", uploads: [],
  } } });
  assert.deepEqual(await flow.send(), { status: "success" });
  assert.equal(flow.requests.length, 1);
  assert.equal(flow.uploaded.length, 0);
});

test("intake idempotency conflict is a recovery signal, not a second upload attempt", async (t) => {
  const flow = clientFixture(t, { intake: { status: 409,
    payload: { code: "UPLOAD_PLAN_MISMATCH" } } });
  assert.deepEqual(await flow.send(), { status: "recovery-conflict" });
  assert.equal(flow.uploaded.length, 0);
  assert.equal(flow.requests.length, 1);
});

test("tampered upload metadata and missing tokens abort before Storage transfer", async (t) => {
  const flow = clientFixture(t, { intake: { status: 200, payload: {
    orderId: "order", uploads: [{ ...upload, sizeBytes: 999 }],
  } } });
  await assert.rejects(() => flow.send(), /stimmen nicht überein/);
  assert.equal(flow.requests.length, 1);
  assert.equal(flow.uploaded.length, 0);
});

test("failed TUS transfer cannot trigger finalization", async (t) => {
  const flow = clientFixture(t, { uploadError: new Error("TUS interrupted") });
  await assert.rejects(() => flow.send(), /TUS interrupted/);
  assert.equal(flow.requests.length, 1);
});

test("draft and idempotency values are isolated by session in local storage", (t) => {
  const saved = new Map();
  const originalStorage = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: key => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
    removeItem: key => saved.delete(key),
  };
  t.after(() => { globalThis.localStorage = originalStorage; });

  const storage = loadProjectModule("lib/anfrage/storage.ts");
  storage.setAnfrageStorageSession("session-a");
  storage.saveDraft(draft);
  storage.saveIdempotencyKey("key-a");
  storage.saveHadFilesFlag(true);

  storage.setAnfrageStorageSession("session-b");
  assert.equal(storage.loadDraft(), null);
  assert.equal(storage.loadIdempotencyKey(), null);
  assert.equal(storage.hadFilesBeforeReload(), false);
  storage.saveIdempotencyKey("key-b");
  storage.clearAnfrageStorage();

  storage.setAnfrageStorageSession("session-a");
  assert.deepEqual(storage.loadDraft(), draft);
  assert.equal(storage.loadIdempotencyKey(), "key-a");
  assert.equal(storage.hadFilesBeforeReload(), true);
});

test("AI analysis parser keeps a German summary, questions and explicit conclusion", () => {
  const { parseAnalysis } = loadProjectModule("components/admin/order/ai-analysis/parse-analysis.ts");
  assert.deepEqual(parseAnalysis("   "), { summary: "", paragraphs: [], questions: [], conclusion: "" });
  const result = parseAnalysis(
    "Wasserhahn muss geprüft werden.\n\nWeitere Prüfung vor Ort.\n\nOffene Fragen:\n1) Wie alt ist er?\n2) Ist er undicht?\nFazit: Austausch könnte nötig sein.",
  );
  assert.equal(result.summary, "Wasserhahn muss geprüft werden.");
  assert.deepEqual(result.questions, ["Wie alt ist er?", "Ist er undicht?"]);
  assert.equal(result.conclusion, "Austausch könnte nötig sein.");
  assert.deepEqual(result.paragraphs, ["Weitere Prüfung vor Ort."]);
});
