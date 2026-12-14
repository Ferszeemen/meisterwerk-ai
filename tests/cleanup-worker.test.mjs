import test from "node:test";
import assert from "node:assert/strict";
import { loadProjectModule } from "./helpers/load-project-module.mjs";
import { fakeSupabase } from "./helpers/fake-supabase.mjs";

const orderId = "00000000-0000-4000-8000-000000000011";
const sessionId = "session-a";
const job = { job_id: "job-a", session_id: sessionId, lease_token: "lease-123" };

function workerFixture({
  jobs = [job], orders = [orderId], dueFolders = [], pendingFolders = [],
  abandoned = [], storageDeleteError = null, acknowledgement = { data: true, error: null },
} = {}) {
  let orderReads = 0;
  const listed = new Map();
  const db = fakeSupabase({
    rpcs: {
      demo_enqueue_expired_session_cleanup: { data: null, error: null },
      demo_list_stale_admin_uploads: { data: abandoned, error: null },
      demo_finish_stale_admin_upload: { data: true, error: null },
      demo_claim_cleanup_jobs: { data: jobs, error: null },
      demo_finish_cleanup_job: acknowledgement,
    },
    tables: {
      orders: q => q.action === "delete"
        ? { data: null, error: null }
        : { data: orderReads++ === 0 ? orders.map(id => ({ id })) : [], error: null },
      demo_deleted_order_folders: q => {
        if (q.action === "delete") return { data: null, error: null };
        const due = q.filters.some(([op]) => op === "lte");
        return { data: due ? dueFolders : pendingFolders, error: null };
      },
    },
    buckets: Object.fromEntries(["order-attachments", "order-thumbnails"].map(bucket => [bucket, {
      list: (prefix) => {
        const key = `${bucket}:${prefix}`;
        const count = listed.get(key) ?? 0;
        listed.set(key, count + 1);
        return { data: count === 0 ? [{ id: "storage-id", name: "original.jpg" }] : [], error: null };
      },
      remove: () => ({ data: [], error: storageDeleteError }),
    }])),
  });
  const { processDemoCleanupJobs } = loadProjectModule("lib/server/demo/cleanup.ts", {
    "@/lib/supabase/admin": { createAdminClient: () => db.client },
  });
  return { processDemoCleanupJobs, ...db };
}

test("cleanup removes private Storage objects before deleting session-owned DB rows", async () => {
  const fixture = workerFixture();
  assert.deepEqual(await fixture.processDemoCleanupJobs(), { processed: 1, failed: 0 });
  assert.deepEqual(fixture.storageCalls.filter(call => call.action === "remove")
    .map(call => call.bucket), ["order-attachments", "order-thumbnails"]);
  const deletion = fixture.queries.find(q => q.table === "orders" && q.action === "delete");
  assert.deepEqual(deletion.filters, [["eq", "id", orderId],
    ["eq", "demo_session_id", sessionId]]);
  assert.deepEqual(fixture.rpcCalls.at(-1), {
    name: "demo_finish_cleanup_job", params: {
      p_job_id: job.job_id, p_lease_token: job.lease_token,
      p_success: true, p_error: null,
    },
  });
});

test("failed Storage deletion preserves DB rows and schedules the same lease as failed", async (t) => {
  t.mock.method(console, "error", () => {});
  const fixture = workerFixture({ storageDeleteError: { message: "Storage down" } });
  assert.deepEqual(await fixture.processDemoCleanupJobs(), { processed: 0, failed: 1 });
  assert.equal(fixture.queries.some(q => q.table === "orders" && q.action === "delete"), false);
  assert.deepEqual(fixture.rpcCalls.at(-1).params, {
    p_job_id: job.job_id, p_lease_token: job.lease_token,
    p_success: false, p_error: "Storage deletion failed: order-attachments",
  });
});

test("deleted-order folders are acknowledged only after both buckets are cleared", async () => {
  const fixture = workerFixture({ jobs: [], orders: [], dueFolders: [{ order_id: orderId, session_id: sessionId }] });
  assert.deepEqual(await fixture.processDemoCleanupJobs(), { processed: 0, failed: 0 });
  const deletion = fixture.queries.find(q =>
    q.table === "demo_deleted_order_folders" && q.action === "delete");
  assert.deepEqual(deletion.filters, [["eq", "order_id", orderId],
    ["eq", "session_id", sessionId]]);
  assert.equal(fixture.storageCalls.filter(c => c.action === "remove").length, 2);
});

test("pending deleted folders block session cleanup even with zero remaining orders", async (t) => {
  t.mock.method(console, "error", () => {});
  const fixture = workerFixture({ orders: [], pendingFolders: [{ order_id: orderId }] });
  assert.deepEqual(await fixture.processDemoCleanupJobs(), { processed: 0, failed: 1 });
  assert.equal(fixture.rpcCalls.at(-1).params.p_error, "Deleted order folders await cleanup");
  assert.equal(fixture.rpcCalls.at(-1).params.p_success, false);
});

test("orphaned admin upload is removed before its reservation is released", async () => {
  const stale = { attachment_id: "attachment-a", session_id: sessionId,
    storage_path: `${orderId}/abandoned.pdf` };
  const fixture = workerFixture({ jobs: [], orders: [], abandoned: [stale] });
  await fixture.processDemoCleanupJobs();
  assert.deepEqual(fixture.storageCalls.find(c => c.action === "remove").args,
    [[stale.storage_path]]);
  assert.ok(fixture.rpcCalls.some(c => c.name === "demo_finish_stale_admin_upload" &&
    c.params.p_attachment_id === stale.attachment_id &&
    c.params.p_session_id === sessionId));
});

test("Storage errors keep orphan reservations for retry instead of acknowledging them", async (t) => {
  t.mock.method(console, "error", () => {});
  const fixture = workerFixture({ jobs: [], orders: [],
    abandoned: [{ attachment_id: "attachment-a", session_id: sessionId,
      storage_path: `${orderId}/abandoned.pdf` }],
    storageDeleteError: { message: "down" },
  });
  await fixture.processDemoCleanupJobs();
  assert.equal(fixture.rpcCalls.some(c => c.name === "demo_finish_stale_admin_upload"), false);
});

test("lost cleanup leases are surfaced instead of reporting a false success", async () => {
  const fixture = workerFixture({ orders: [], acknowledgement: { data: false, error: null } });
  await assert.rejects(() => fixture.processDemoCleanupJobs(), /acknowledgement failed/);
});
