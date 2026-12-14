import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (relativePath) => readFileSync(
  new URL(`../${relativePath}`, import.meta.url), "utf8"
);
const cleanup = read("lib/server/demo/cleanup.ts");
const deletion = read("lib/server/admin/orders/delete-order.ts");
const confirm = read("lib/server/admin/orders/attachments/upload/confirm-attachment-upload.ts");

test("cleanup RPC receives a per-acquisition lease token", () => {
  assert.match(cleanup, /p_lease_token:\s*job\.lease_token/);
});

test("order deletion and folder cleanup use the session-scoped RPC contract", () => {
  assert.match(deletion, /rpc\("demo_delete_order"/);
  assert.match(deletion, /p_session_id:\s*sessionId/);
  assert.match(cleanup, /cleanupDeletedOrderFolders\(admin\)/);
  assert.match(cleanup, /removeOrderFiles\(admin, folder\.order_id\)/);
  assert.match(cleanup, /if\s*\(pending\?\.length\)\s*throw/);
});

test("expired signed upload recovery uses the cleanup RPCs and confirmation deadline", () => {
  assert.match(cleanup, /demo_list_stale_admin_uploads/);
  assert.match(cleanup, /demo_finish_stale_admin_upload/);
  assert.match(confirm, /new Date\(reservation\.created_at\).*130 \* 60_000/);
});

test("n8n example points at the actual shared webhook path", () => {
  const env = read(".env.example");
  const workflow = JSON.parse(read("workflows/handwerker-ai_workflow.json"));
  const webhook = workflow.nodes.find(node => node.name === "Webhook");
  assert.ok(webhook);
  assert.equal(webhook.parameters.path, "new_order");
  assert.match(env, /^N8N_WEBHOOK_URL=.*\/webhook\/new_order$/m);
});
