import test from "node:test";
import assert from "node:assert/strict";
import { loadProjectModule } from "./helpers/load-project-module.mjs";
import { fakeSupabase } from "./helpers/fake-supabase.mjs";

const orderId = "00000000-0000-4000-8000-000000000011";
const idempotencyKey = "00000000-0000-4000-8000-000000000012";
const session = { id: "session-a", userId: "user-a", verifiedEmail: "verified@example.de", ipHash: "hash-a" };
const file = { name: "leak.jpg", type: "image/jpeg", size: 123, attachmentType: "photo" };
const input = {
  session, name: "Max", phone: "+49211123456", plz: "40210",
  location: "Düsseldorf", description: "Wasserhahn tropft seit Tagen.",
  email: session.verifiedEmail, idempotencyKey, files: [file],
};
const pending = {
  id: "attachment-a", order_id: orderId, original_name: file.name,
  mime_type: file.type, size_bytes: file.size, attachment_type: file.attachmentType,
  storage_path: `${orderId}/attachment-a.jpg`, position: 0,
};

function routeFixture({ auth = { ok: true, session }, create = async () => ({
  ok: true, status: 201, data: { orderId },
}) } = {}) {
  const created = [];
  const { POST } = loadProjectModule("app/api/orders/route.ts", {
    "@/lib/server/demo/require-session": { requireDemoSession: async () => auth },
    "@/lib/server/orders/create-order": { createOrder: async (data) => {
      created.push(data); return create(data);
    } },
  });
  const send = (body) => POST(new Request("https://demo.example.de/api/orders", {
    method: "POST", headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));
  return { send, created };
}

test("public API: revoked sessions are denied before parsing or creating anything", async () => {
  const fixture = routeFixture({ auth: { ok: false, status: 403, reason: "session_inactive" } });
  const response = await fixture.send("broken json");
  assert.equal(response.status, 403);
  assert.equal((await response.json()).reason, "session_inactive");
  assert.equal(fixture.created.length, 0);
});

test("public API: uses verified session email, never the forged request email", async () => {
  const fixture = routeFixture();
  const response = await fixture.send({
    ...input, name: "  Max  ", email: "attacker@elsewhere.de", files: [file],
  });
  assert.equal(response.status, 201);
  assert.equal(fixture.created.length, 1);
  assert.equal(fixture.created[0].email, session.verifiedEmail);
  assert.equal(fixture.created[0].name, "Max");
  assert.equal(fixture.created[0].session.id, "session-a");
});

test("public API: invalid JSON, fields, UUID and attachments fail before the DB boundary", async () => {
  const fixture = routeFixture();
  const samples = [
    "{invalid", { ...input, description: "short" },
    { ...input, idempotencyKey: "not-a-uuid" },
    { ...input, files: [ { ...file, type: "image/svg+xml" } ] },
    { ...input, files: null },
  ];
  for (const sample of samples) assert.equal((await fixture.send(sample)).status, 400);
  assert.equal(fixture.created.length, 0);
});

test("public API: propagates domain HTTP statuses and recovery conflicts", async () => {
  const fixture = routeFixture({ create: async () => ({
    ok: false, status: 409, error: "Conflict", code: "UPLOAD_PLAN_MISMATCH",
  }) });
  const response = await fixture.send(input);
  assert.equal(response.status, 409);
  assert.deepEqual(await response.json(), { error: "Conflict", code: "UPLOAD_PLAN_MISMATCH" });
});

function creationFixture({ rpc = { data: { ok: true, order_id: orderId, duplicate: false }, error: null },
  order = { data: { id: orderId, intake_status: "uploading", requires_manual_estimate: false }, error: null },
  pendingUploads = [pending], storageInfo = { data: null, error: { message: "Not found" } } } = {}) {
  const db = fakeSupabase({
    rpcs: { demo_create_intake_order: rpc },
    tables: { orders: order, pending_uploads: { data: pendingUploads, error: null } },
    buckets: { "order-attachments": {
      info: storageInfo, createSignedUploadUrl: { data: { token: "signed" }, error: null },
    } },
  });
  const { createOrder } = loadProjectModule("lib/server/orders/create-order.ts", {
    "@/lib/supabase/admin": { createAdminClient: () => db.client },
  });
  return { createOrder, ...db };
}

test("create-order RPC receives session-scoped, validated fields and idempotency key", async () => {
  const fixture = creationFixture();
  const result = await fixture.createOrder(input);
  assert.equal(result.ok, true);
  assert.equal(result.status, 201);
  assert.equal(result.data.uploads[0].token, "signed");
  assert.equal(result.data.uploads[0].alreadyUploaded, false);
  const params = fixture.rpcCalls[0].params;
  assert.equal(params.p_session_id, session.id);
  assert.equal(params.p_user_id, session.userId);
  assert.equal(params.p_ip_hash, session.ipHash);
  assert.equal(params.p_idempotency_key, idempotencyKey);
  assert.deepEqual(params.p_files, [file]);
  assert.deepEqual(fixture.queries[0].filters, [
    ["eq", "id", orderId], ["eq", "demo_session_id", session.id],
  ]);
});

test("replayed ready order is idempotent: no new tokens and no pending upload queries", async () => {
  const fixture = creationFixture({
    rpc: { data: { ok: true, order_id: orderId, duplicate: true }, error: null },
    order: { data: { id: orderId, intake_status: "ready", requires_manual_estimate: false,
    }, error: null },
  });
  const result = await fixture.createOrder(input);
  assert.equal(result.status, 200);
  assert.equal(result.data.duplicate, true);
  assert.equal(result.data.alreadyFinalized, true);
  assert.deepEqual(result.data.uploads, []);
  assert.equal(fixture.storageCalls.length, 0);
  assert.equal(fixture.queries.length, 1);
});

test("resumed uploads reuse matching Storage objects and reject changed plans", async () => {
  const existing = creationFixture({ storageInfo: {
    data: { size: file.size, contentType: file.type }, error: null,
  } });
  const result = await existing.createOrder(input);
  assert.equal(result.data.uploads[0].alreadyUploaded, true);
  assert.equal(result.data.uploads[0].token, null);
  assert.equal(existing.storageCalls.some(c => c.action === "createSignedUploadUrl"), false);

  const mismatched = creationFixture({ pendingUploads: [{ ...pending, size_bytes: 999 }] });
  const conflict = await mismatched.createOrder(input);
  assert.equal(conflict.status, 409);
  assert.equal(conflict.code, "UPLOAD_PLAN_MISMATCH");
  assert.equal(mismatched.storageCalls.length, 0);
});

test("existing Storage object with wrong size/MIME cannot be silently reused", async () => {
  for (const info of [
    { size: 124, contentType: "image/jpeg" },
    { size: 123, contentType: "application/pdf" },
  ]) {
    const fixture = creationFixture({ storageInfo: { data: info, error: null } });
    await assert.rejects(() => fixture.createOrder(input), /does not match upload plan/);
    assert.equal(fixture.storageCalls.some(c => c.action === "createSignedUploadUrl"), false);
  }
});

test("intake RPC errors, storage mismatch and rate limits yield distinct outcomes", async (t) => {
  t.mock.method(console, "error", () => {});
  const cases = [
    [{ data: null, error: { code: "DOWN" } }, 500, undefined],
    [{ data: { ok: false, reason: "upload_plan_mismatch" }, error: null }, 409, "UPLOAD_PLAN_MISMATCH"],
    [{ data: { ok: false, reason: "upload_limit" }, error: null }, 429, undefined],
  ];
  for (const [rpc, status, code] of cases) {
    const fixture = creationFixture({ rpc });
    const result = await fixture.createOrder(input);
    assert.equal(result.status, status);
    assert.equal(result.code, code);
    assert.equal(fixture.queries.length, 0);
  }
});

test("finalization verifies Storage bytes and MIME before attaching records", async (t) => {
  t.mock.method(console, "error", () => {});
  for (const stored of [
    { data: null, error: { message: "missing" } },
    { data: { size: file.size - 1, contentType: file.type }, error: null },
    { data: { size: file.size, contentType: "text/plain" }, error: null },
  ]) {
    const db = fakeSupabase({ buckets: { "order-attachments": { info: stored } } });
    const { verifyOrderUploads } = loadProjectModule(
      "lib/server/orders/finalize/storage-verification.ts",
    );
    const result = await verifyOrderUploads(db.client, orderId, [pending]);
    assert.equal(result.ok, false);
    assert.equal(result.status, 409);
  }
  const db = fakeSupabase({ buckets: { "order-attachments": {
    info: { data: { size: file.size, contentType: "IMAGE/JPEG" }, error: null },
  } } });
  const { verifyOrderUploads } = loadProjectModule(
    "lib/server/orders/finalize/storage-verification.ts",
  );
  assert.deepEqual(await verifyOrderUploads(db.client, orderId, [pending]), { ok: true });
});

function finalizationFixture({ status = "uploading", expected = 1, uploads = [pending], verified = true, transition = "success" } = {}) {
  const scheduled = [];
  let reads = 0;
  const db = fakeSupabase({ tables: {
    orders: (query) => query.action === "read"
      ? { data: ++reads > 1 && transition === "deleted" ? null : { id: orderId, intake_status: reads > 1 && transition === "replayed" ? "ready" : status, expected_image_count: expected,
        image_count: 1 }, error: null }
      : { data: transition === "success" ? { id: orderId } : null, error: null },
    pending_uploads: (query) => query.action === "delete"
      ? { data: null, error: null } : { data: uploads, error: null },
    attachments: { data: null, error: null },
  } });
  const { finalizeOrder } = loadProjectModule("lib/server/orders/finalize/finalize-order.ts", {
    "@/lib/supabase/admin": { createAdminClient: () => db.client },
    "@/lib/server/orders/finalize/storage-verification": {
      verifyOrderUploads: async () => verified
        ? { ok: true } : { ok: false, status: 409, error: "Missing upload" },
    },
    "@/lib/server/orders/finalize/thumbnail-generation": {
      scheduleThumbnailGeneration: id => scheduled.push(id),
    },
  });
  return { finalizeOrder, scheduled, ...db };
}

test("finalize is replay-safe and updates only an owned uploading order", async () => {
  const fixture = finalizationFixture();
  const result = await fixture.finalizeOrder(orderId, session.id);
  assert.equal(result.ok, true);
  assert.equal(result.data.alreadyFinalized, false);
  assert.equal(result.data.imageCount, 1);
  const update = fixture.queries.find(q => q.table === "orders" && q.action === "update");
  assert.ok(update);
  assert.deepEqual(update.filters, [
    ["eq", "id", orderId], ["eq", "demo_session_id", session.id],
    ["eq", "intake_status", "uploading"],
  ]);
  const upsert = fixture.queries.find(q => q.table === "attachments" && q.action === "upsert");
  assert.equal(upsert.value[0].storage_path, pending.storage_path);
  assert.deepEqual(upsert.options, { onConflict: "id", ignoreDuplicates: true });
  assert.deepEqual(fixture.scheduled, [orderId]);

  const replay = finalizationFixture({ status: "ready" });
  const replayResult = await replay.finalizeOrder(orderId, session.id);
  assert.equal(replayResult.data.alreadyFinalized, true);
  assert.equal(replay.queries.length, 1);
  assert.deepEqual(replay.scheduled, [orderId]);
});

test("finalize refuses missing photos or incomplete uploads without mutating order", async (t) => {
  t.mock.method(console, "error", () => {});
  for (const fixture of [finalizationFixture({ expected: 2 }),
    finalizationFixture({ verified: false })]) {
    const result = await fixture.finalizeOrder(orderId, session.id);
    assert.equal(result.status, 409);
    assert.equal(fixture.queries.some(q => q.action !== "read"), false);
    assert.deepEqual(fixture.scheduled, []);
  }
});


test("finalization reports a deleted order as missing and accepts a concurrent ready transition", async () => {
  const deleted = finalizationFixture({ transition: "deleted", expected: 0, uploads: [] });
  assert.equal((await deleted.finalizeOrder(orderId, session.id)).status, 404);
  assert.deepEqual(deleted.scheduled, []);
  assert.equal(deleted.queries.some(q => q.table === "pending_uploads" && q.action === "delete"), false);
  const replayed = finalizationFixture({ transition: "replayed" });
  assert.equal((await replayed.finalizeOrder(orderId, session.id)).data.alreadyFinalized, true);
});

test("storage limit is not presented as a temporary rate limit", async () => {
  const fixture = creationFixture({ rpc: { data: { ok: false, reason: "session_storage_limit" }, error: null } });
  const result = await fixture.createOrder(input);
  assert.equal(result.status, 429);
  assert.match(result.error, /100 Dateien und 200 MB/);
  assert.doesNotMatch(result.error, /warten/);
});
