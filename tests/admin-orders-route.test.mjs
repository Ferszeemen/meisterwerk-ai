import test from "node:test";
import assert from "node:assert/strict";
import { loadProjectModule } from "./helpers/load-project-module.mjs";

const orderId = "00000000-0000-4000-8000-000000000011";
const session = { id: "session-a", userId: "user-a", ipHash: "hash-a" };

function fixture({ authorized = true, owns = true, quota = { ok: true, eventId: 42 },
  deleted = { ok: true }, updated = { ok: true, order: { id: orderId } } } = {}) {
  const operations = [];
  const { PATCH, DELETE } = loadProjectModule("app/api/admin/orders/[id]/route.ts", {
    "@/lib/server/admin/authorize-admin-api": { authorizeAdminApi: async () => authorized
      ? { ok: true, session, adminClient: {} }
      : { ok: false, response: Response.json({ error: "unauthorized" }, { status: 401 }) } },
    "@/lib/server/demo/ownership": { ownsDemoOrder: async (id, sessionId) => {
      operations.push(["owns", id, sessionId]); return owns;
    } },
    "@/lib/server/demo/limits": {
      reserveDemoAction: async (...args) => { operations.push(["reserve", ...args]); return quota; },
      finishDemoAction: async (...args) => { operations.push(["finish", ...args]); },
    },
    "@/lib/server/admin/orders/delete-order": { deleteAdminOrder: async (...args) => {
      operations.push(["delete", ...args]); return deleted;
    } },
    "@/lib/server/admin/orders/update-order": { updateAdminOrder: async (...args) => {
      operations.push(["update", ...args]); return updated;
    } },
  });
  const context = { params: Promise.resolve({ id: orderId }) };
  const sendPatch = () => PATCH(new Request("https://demo.example.test/order", {
    method: "PATCH", body: JSON.stringify({ status: "completed" }),
  }), context);
  const sendDelete = () => DELETE(new Request("https://demo.example.test/order", {
    method: "DELETE",
  }), context);
  return { sendPatch, sendDelete, operations };
}

test("admin order APIs deny unauthorized users without reading ownership or writing", async () => {
  const f = fixture({ authorized: false });
  assert.equal((await f.sendPatch()).status, 401);
  assert.equal((await f.sendDelete()).status, 401);
  assert.deepEqual(f.operations, []);
});

test("foreign orders return 404 without consuming quota or mutating data", async () => {
  const f = fixture({ owns: false });
  assert.equal((await f.sendPatch()).status, 404);
  assert.equal((await f.sendDelete()).status, 404);
  assert.deepEqual(f.operations, [["owns", orderId, "session-a"],
    ["owns", orderId, "session-a"]]);
});

test("order deletion reserves edit quota and settles it only after deletion", async () => {
  const f = fixture();
  const response = await f.sendDelete();
  assert.equal(response.status, 200);
  assert.deepEqual(f.operations.map(([action]) => action), ["owns", "reserve", "delete", "finish"]);
  assert.equal(f.operations[1][2], "order_edit");
  assert.deepEqual(f.operations[1][3], { order_id: orderId });
  assert.equal(f.operations[2][3], "session-a");
  assert.deepEqual(f.operations[3].slice(2), [42, true]);
});

test("quota rejection prevents delete and failed deletion settles as failure", async () => {
  const limited = fixture({ quota: { ok: false, reason: "edit_limit" } });
  assert.equal((await limited.sendDelete()).status, 429);
  assert.deepEqual(limited.operations.map(([action]) => action), ["owns", "reserve"]);

  const failed = fixture({ deleted: { ok: false, status: 500, error: "DB unavailable" } });
  const response = await failed.sendDelete();
  assert.equal(response.status, 500);
  assert.deepEqual(failed.operations.at(-1).slice(2), [42, false]);
});

test("authorized PATCH passes the active session and preserves domain failure statuses", async () => {
  const success = fixture();
  assert.equal((await success.sendPatch()).status, 200);
  assert.equal(success.operations[1][2], orderId);
  assert.equal(success.operations[1][4], session);
  const rejected = fixture({ updated: { ok: false, status: 429, error: "rate-limited" } });
  assert.equal((await rejected.sendPatch()).status, 429);
});


test("managed order creation accepts a name without optional fields", async () => {
  const { createAdminOrder } = loadProjectModule("lib/server/admin/orders/create-order.ts");
  const calls = [];
  const client = { rpc: async (...args) => { calls.push(args); return { data: { ok: true, order_id: orderId }, error: null }; } };
  const result = await createAdminOrder(client, { idempotencyKey: orderId, customerName: "Max Mustermann" }, session);
  assert.equal(result.ok, true);
  assert.equal(calls[0][0], "demo_create_managed_order");
  assert.equal(calls[0][1].p_data.customer_phone, "");
  assert.equal(calls[0][1].p_data.customer_plz, "");
  assert.equal(calls[0][1].p_data.description, "");
  assert.equal(calls[0][1].p_data.source, "other");
  assert.equal(calls[0][1].p_data.manual_estimate_min, null);
  assert.equal((await createAdminOrder(client, { idempotencyKey: orderId, customerName: " " }, session)).status, 400);
  assert.equal(calls.length, 1);
});

test("managed order RPC validation rejection returns 400", async () => {
  const { createAdminOrder } = loadProjectModule("lib/server/admin/orders/create-order.ts");
  const result = await createAdminOrder({ rpc: async () => ({ data: { ok: false, reason: "invalid_request" }, error: null }) }, { idempotencyKey: orderId, customerName: "Max Mustermann" }, session);
  assert.equal(result.status, 400);
});


test("managed order updates allow empty contact fields", async () => {
  const { updateAdminOrder } = loadProjectModule("lib/server/admin/orders/update-order.ts");
  const body = { status: "in_execution", customerName: "A", customerEmail: "", customerPhone: "", customerPlz: "", description: "", adminNotes: "Updated" };
  const calls = [];
  const client = { rpc: async (...args) => { calls.push(args); return { data: { ok: true, order: { id: orderId } }, error: null }; } };
  const result = await updateAdminOrder(client, orderId, body, session);
  assert.equal(result.ok, true);
  assert.equal(calls[0][1].p_data.customer_phone, "");
  assert.equal(calls[0][1].p_data.customer_plz, "");
  assert.equal(calls[0][1].p_data.status, "in_execution");
  assert.equal(calls[0][1].p_data.admin_notes, "Updated");
});

test("managed order update distinguishes validation, quota and server errors", async () => {
  const { updateAdminOrder } = loadProjectModule("lib/server/admin/orders/update-order.ts");
  const body = { status: "in_progress", customerName: "Max", customerEmail: "", customerPhone: "", customerPlz: "", description: "" };
  for (const [reason, status] of [["invalid_request", 400], ["invalid_price_range", 400], ["order_not_owned", 404], ["user_minute_limit", 429], ["session_inactive", 403], ["demo_disabled", 503], ["request_in_progress", 409], ["unexpected", 500]]) {
    const result = await updateAdminOrder({ rpc: async () => ({ data: { ok: false, reason }, error: null }) }, orderId, body, session);
    assert.equal(result.status, status, reason);
  }
});
