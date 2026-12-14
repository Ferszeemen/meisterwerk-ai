import test from "node:test";
import assert from "node:assert/strict";
import { loadProjectModule } from "./helpers/load-project-module.mjs";
import { fakeSupabase } from "./helpers/fake-supabase.mjs";

const orderId = "00000000-0000-4000-8000-000000000011";
const runId = "00000000-0000-4000-8000-000000000022";
const session = { id: "session-a", userId: "user-a", ipHash: "hash-a" };

function fixture({ owned = true, authorized = true, claim = { data: { claimed: true, run_id: runId }, error: null },
  cancel = { data: true, error: null } } = {}) {
  const db = fakeSupabase({ rpcs: {
    demo_claim_manual_ai_processing: claim,
    demo_cancel_manual_ai_run: cancel,
  } });
  const { POST } = loadProjectModule("app/api/admin/orders/[id]/send-to-ai/route.ts", {
    "@/lib/server/admin/authorize-admin-api": { authorizeAdminApi: async () => authorized
      ? { ok: true, session, adminClient: db.client }
      : { ok: false, response: Response.json({ error: "denied" }, { status: 403 }) } },
    "@/lib/server/demo/ownership": { ownsDemoOrder: async () => owned },
  });
  async function send(body = { sendEmail: false }, id = orderId) {
    const response = await POST(new Request("https://demo.example.test/ai", {
      method: "POST", body: typeof body === "string" ? body : JSON.stringify(body),
    }), { params: Promise.resolve({ id }) });
    return { status: response.status, json: await response.json() };
  }
  return { send, ...db };
}

async function webhookEnvironment(run) {
  const before = {
    N8N_WEBHOOK_URL: process.env.N8N_WEBHOOK_URL,
    N8N_WEBHOOK_SECRET: process.env.N8N_WEBHOOK_SECRET,
  };
  process.env.N8N_WEBHOOK_URL = "https://n8n.example.test/webhook/new_order";
  process.env.N8N_WEBHOOK_SECRET = "test-secret";
  try { await run(); }
  finally {
    for (const [key, value] of Object.entries(before)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test("AI start refuses unauthorized, foreign and malformed requests without claiming quota", async () => {
  await webhookEnvironment(async () => {
    const cases = [
      [fixture({ authorized: false }), { sendEmail: true }, orderId, 403],
      [fixture({ owned: false }), { sendEmail: true }, orderId, 404],
      [fixture(), { sendEmail: true }, "bad", 400],
      [fixture(), "invalid json", orderId, 400],
      [fixture(), { sendEmail: "yes" }, orderId, 400],
      [fixture(), {}, orderId, 400],
    ];
    for (const [f, body, id, status] of cases) {
      assert.equal((await f.send(body, id)).status, status);
      assert.equal(f.rpcCalls.length, 0);
    }
  });
});

test("quota rejections return 429 and never dispatch the webhook", async (t) => {
  await webhookEnvironment(async () => {
    const calls = [];
    t.mock.method(globalThis, "fetch", async (...args) => { calls.push(args); return new Response(); });
    const limited = fixture({ claim: { data: { claimed: false, reason: "ai_user_limit" }, error: null } });
    const response = await limited.send({ sendEmail: true });
    assert.equal(response.status, 429);
    assert.equal(response.json.reason, "ai_user_limit");
    assert.equal(calls.length, 0);
    assert.equal(limited.rpcCalls.length, 1);
  });
});

test("successful dispatch binds verified session, run ID and send-email choice", async (t) => {
  await webhookEnvironment(async () => {
    let sent;
    t.mock.method(globalThis, "fetch", async (url, init) => {
      sent = { url, init }; return new Response(null, { status: 204 });
    });
    const db = fixture();
    const response = await db.send({ sendEmail: true });
    assert.equal(response.status, 202);
    assert.deepEqual({ orderId: response.json.orderId, runId: response.json.runId,
      sendEmail: response.json.sendEmail }, { orderId, runId, sendEmail: true });
    assert.deepEqual(db.rpcCalls[0], {
      name: "demo_claim_manual_ai_processing", params: {
        p_order_id: orderId, p_send_email: true, p_user_id: session.userId,
        p_session_id: session.id, p_ip_hash: session.ipHash,
      },
    });
    assert.equal(sent.url, process.env.N8N_WEBHOOK_URL);
    assert.equal(sent.init.headers["X-Webhook-Secret"], "test-secret");
    assert.equal(sent.init.cache, "no-store");
    assert.deepEqual(JSON.parse(sent.init.body), {
      trigger: "manual", orderId, runId, sendEmail: true,
    });
  });
});

test("transport uncertainty never cancels a potentially running AI job", async (t) => {
  t.mock.method(console, "error", () => {});
  await webhookEnvironment(async () => {
    t.mock.method(globalThis, "fetch", async () => { throw new Error("timeout"); });
    const db = fixture();
    const response = await db.send();
    assert.equal(response.status, 502);
    assert.equal(response.json.reason, "delivery_uncertain");
    assert.equal(db.rpcCalls.map(c => c.name).includes("demo_cancel_manual_ai_run"), false);
  });
});

test("explicit webhook rejection cancels the reservation only on confirmed rollback", async (t) => {
  t.mock.method(console, "error", () => {});
  await webhookEnvironment(async () => {
    t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
    const cancelled = fixture();
    const confirmed = await cancelled.send();
    assert.equal(confirmed.status, 502);
    assert.equal(confirmed.json.reason, "webhook_rejected");
    assert.deepEqual(cancelled.rpcCalls[1], {
      name: "demo_cancel_manual_ai_run", params: { p_run_id: runId },
    });

    const uncertain = fixture({ cancel: { data: false, error: null } });
    const failed = await uncertain.send();
    assert.equal(failed.status, 502);
    assert.equal(failed.json.reason, "delivery_uncertain");
  });
});
