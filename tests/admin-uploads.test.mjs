import test from "node:test";
import assert from "node:assert/strict";
import { loadProjectModule } from "./helpers/load-project-module.mjs";
import { fakeSupabase } from "./helpers/fake-supabase.mjs";

const orderId = "00000000-0000-4000-8000-000000000011";
const attachmentId = "00000000-0000-4000-8000-000000000022";
const sessionId = "session-a";
const storagePath = `${orderId}/${attachmentId}.jpg`;
const uploaded = { attachmentId, storagePath, originalName: "leak.jpg",
  mimeType: "image/jpeg", sizeBytes: 123, attachmentType: "photo" };
const reservation = { id: attachmentId, order_id: orderId,
  storage_path: storagePath, mime_type: "image/jpeg", size_bytes: 123,
  deleted_at: null, created_at: new Date().toISOString() };

function prepareFixture({ order = { id: orderId }, reserved = true,
  signed = { data: { token: "token-1", signedUrl: "https://storage.test/upload" }, error: null } } = {}) {
  const db = fakeSupabase({
    tables: { orders: { data: order, error: null } },
    rpcs: {
      demo_reserve_admin_upload: { data: reserved, error: null },
      demo_release_admin_upload: { data: true, error: null },
    },
    buckets: { "order-attachments": { createSignedUploadUrl: signed } },
  });
  const { prepareAdminAttachmentUpload } = loadProjectModule(
    "lib/server/admin/orders/attachments/upload/prepare-attachment-upload.ts",
  );
  return { prepare: body => prepareAdminAttachmentUpload(db.client, orderId, body, sessionId), ...db };
}

test("admin upload checks ownership before reserving a byte of quota", async () => {
  const fixture = prepareFixture({ order: null });
  assert.equal((await fixture.prepare({ fileName: "a.jpg", mimeType: "image/jpeg", sizeBytes: 1 })).status, 404);
  assert.equal(fixture.rpcCalls.length, 0);
  assert.equal(fixture.storageCalls.length, 0);
  assert.deepEqual(fixture.queries[0].filters, [["eq", "id", orderId],
    ["eq", "demo_session_id", sessionId]]);
});

test("admin upload validates before reservation and handles shared storage quota exhaustion", async () => {
  const fixture = prepareFixture({ reserved: false });
  assert.equal((await fixture.prepare({ fileName: "a.svg", mimeType: "image/svg+xml", sizeBytes: 5 })).status, 400);
  assert.equal(fixture.rpcCalls.length, 0);
  const result = await fixture.prepare({ fileName: "a.jpg", mimeType: "image/jpeg", sizeBytes: 5 });
  assert.equal(result.status, 409);
  assert.equal(fixture.rpcCalls[0].params.p_session_id, sessionId);
  assert.equal(fixture.rpcCalls[0].params.p_order_id, orderId);
  assert.equal(fixture.rpcCalls[0].params.p_size_bytes, 5);
  assert.equal(fixture.storageCalls.length, 0);
});

test("failed signed URL creation releases its otherwise stranded reservation", async (t) => {
  t.mock.method(console, "error", () => {});
  const fixture = prepareFixture({ signed: { data: null, error: { message: "offline" } } });
  const result = await fixture.prepare({ fileName: "a.jpg", mimeType: "image/jpeg", sizeBytes: 5 });
  assert.equal(result.status, 500);
  assert.equal(fixture.rpcCalls[1].name, "demo_release_admin_upload");
  assert.equal(fixture.rpcCalls[1].params.p_session_id, sessionId);
  assert.equal(fixture.rpcCalls[1].params.p_attachment_id,
    fixture.rpcCalls[0].params.p_attachment_id);
});

test("successful preparation uses a generated private path and returns upload token", async () => {
  const fixture = prepareFixture();
  const result = await fixture.prepare({ fileName: "  leak.png  ", mimeType: "image/png", sizeBytes: 345 });
  assert.equal(result.ok, true);
  assert.equal(result.upload.originalName, "leak.png");
  assert.equal(result.upload.attachmentType, "photo");
  assert.equal(result.upload.token, "token-1");
  assert.match(result.upload.storagePath,
    new RegExp(`^${orderId}/[0-9a-f-]{36}\\.png$`));
  assert.deepEqual(fixture.storageCalls[0].args, [result.upload.storagePath]);
});

function confirmFixture({ order = { id: orderId }, reservationRow = reservation,
  existing = null, stored = [{ name: `${attachmentId}.jpg`,
    metadata: { size: 123, mimetype: "image/jpeg" } }] } = {}) {
  const db = fakeSupabase({
    tables: {
      orders: { data: order, error: null },
      demo_admin_upload_reservations: { data: reservationRow, error: null },
      attachments: q => q.action === "insert"
        ? { data: null, error: null } : { data: existing, error: null },
    },
    buckets: { "order-attachments": { list: { data: stored, error: null } } },
    rpcs: { demo_confirm_admin_upload: { data: true, error: null } },
  });
  const { confirmAdminAttachmentUpload } = loadProjectModule(
    "lib/server/admin/orders/attachments/upload/confirm-attachment-upload.ts",
  );
  return { confirm: body => confirmAdminAttachmentUpload(db.client, orderId, body, sessionId), ...db };
}

test("confirmation rejects a reservation belonging to another order or session", async () => {
  const wrong = confirmFixture({ reservationRow: { ...reservation, order_id: "other" } });
  assert.equal((await wrong.confirm(uploaded)).status, 409);
  assert.equal(wrong.storageCalls.length, 0);
  assert.deepEqual(wrong.queries[1].filters, [["eq", "id", attachmentId],
    ["eq", "session_id", sessionId]]);
  const deleted = confirmFixture({ reservationRow: { ...reservation, deleted_at: "2026-01-01" } });
  assert.equal((await deleted.confirm(uploaded)).status, 409);
});

test("confirmed upload replay is idempotent and does not reinsert an attachment", async () => {
  const fixture = confirmFixture({ existing: { id: attachmentId, order_id: orderId,
    storage_path: storagePath, attachment_type: "photo" } });
  const result = await fixture.confirm(uploaded);
  assert.deepEqual(result, { ok: true, alreadyConfirmed: true, attachmentId });
  assert.equal(fixture.queries.some(q => q.action === "insert"), false);
  assert.equal(fixture.storageCalls.length, 0);
  assert.equal(fixture.rpcCalls[0].name, "demo_confirm_admin_upload");
});

test("unconfirmed expired signed upload cannot be promoted to attachment", async () => {
  const fixture = confirmFixture({ reservationRow: {
    ...reservation, created_at: new Date(Date.now() - 131 * 60_000).toISOString(),
  } });
  const result = await fixture.confirm(uploaded);
  assert.equal(result.status, 409);
  assert.equal(fixture.storageCalls.length, 0);
});

test("confirmation verifies stored bytes and MIME before inserting the attachment", async () => {
  for (const metadata of [null, { size: 122, mimetype: "image/jpeg" },
    { size: 123, mimetype: "text/plain" }]) {
    const fixture = confirmFixture({ stored: [{ name: `${attachmentId}.jpg`, metadata }] });
    const result = await fixture.confirm(uploaded);
    assert.equal(result.status, 400);
    assert.equal(fixture.queries.some(q => q.action === "insert"), false);
    assert.equal(fixture.rpcCalls.length, 0);
  }
});

test("successful confirmation persists verified attachment and settles the reservation", async () => {
  const fixture = confirmFixture();
  const result = await fixture.confirm(uploaded);
  assert.deepEqual(result, { ok: true, alreadyConfirmed: false, attachmentId });
  const insert = fixture.queries.find(q => q.action === "insert");
  assert.deepEqual({ id: insert.value.id, order_id: insert.value.order_id,
    size_bytes: insert.value.size_bytes, uploaded_by: insert.value.uploaded_by },
    { id: attachmentId, order_id: orderId, size_bytes: 123, uploaded_by: "admin" });
  assert.deepEqual(fixture.rpcCalls.at(-1).params, {
    p_attachment_id: attachmentId, p_session_id: sessionId,
  });
});
