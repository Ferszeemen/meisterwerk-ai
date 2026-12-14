import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

const BUCKETS = ["order-attachments", "order-thumbnails"] as const;
type AdminClient = ReturnType<typeof createAdminClient>;

async function removeOrderFiles(admin: AdminClient, orderId: string) {
  for (const bucket of BUCKETS) {
    for (let page = 0; page < 100; page++) {
      const { data, error } = await admin.storage
        .from(bucket)
        .list(orderId, { limit: 100, offset: 0 });
      if (error) throw new Error(`Storage listing failed: ${bucket}`);
      const paths = (data ?? [])
        .filter((item) => item.name && item.id)
        .map((item) => `${orderId}/${item.name}`);
      if (paths.length === 0) break;
      const removed = await admin.storage.from(bucket).remove(paths);
      if (removed.error) throw new Error(`Storage deletion failed: ${bucket}`);
      if (page === 99)
        throw new Error("Storage folder exceeds cleanup safety limit");
    }
  }
}

async function cleanupDeletedOrderFolders(admin: AdminClient) {
  const { data: folders, error } = await admin
    .from("demo_deleted_order_folders")
    .select("order_id,session_id")
    .lte("delete_after", new Date().toISOString())
    .order("delete_after")
    .limit(25);
  if (error) throw new Error("Deleted order cleanup listing failed");

  for (const folder of folders ?? []) {
    try {
      await removeOrderFiles(admin, folder.order_id);
      const { error: deleteError } = await admin
        .from("demo_deleted_order_folders")
        .delete()
        .eq("order_id", folder.order_id)
        .eq("session_id", folder.session_id);
      if (deleteError)
        throw new Error("Deleted order cleanup acknowledgement failed");
    } catch (error) {
      console.error("Deleted order folder cleanup failed", {
        orderId: folder.order_id,
        error,
      });
    }
  }
}

async function cleanupAbandonedAdminUploads(admin: AdminClient) {
  const { data: abandoned, error } = await admin.rpc(
    "demo_list_stale_admin_uploads",
    {
      p_max: 25,
    },
  );
  if (error) throw new Error("Abandoned upload listing failed");
  for (const reservation of abandoned ?? []) {
    try {
      const removed = await admin.storage
        .from("order-attachments")
        .remove([reservation.storage_path]);
      if (removed.error)
        throw new Error("Abandoned upload Storage deletion failed");
      const { data: finished, error: finishError } = await admin.rpc(
        "demo_finish_stale_admin_upload",
        {
          p_attachment_id: reservation.attachment_id,
          p_session_id: reservation.session_id,
        },
      );
      if (finishError || finished !== true) {
        throw new Error("Abandoned upload reservation acknowledgement failed");
      }
    } catch (error) {
      console.error("Abandoned upload cleanup failed", {
        id: reservation.attachment_id,
        error,
      });
    }
  }
}

async function cleanupSession(admin: AdminClient, sessionId: string) {
  for (let batch = 0; batch < 100; batch++) {
    const { data: orders, error } = await admin
      .from("orders")
      .select("id")
      .eq("demo_session_id", sessionId)
      .limit(25);
    if (error) throw new Error("Cleanup orders listing failed");
    if (!orders?.length) {
      const { data: pending, error: pendingError } = await admin
        .from("demo_deleted_order_folders")
        .select("order_id")
        .eq("session_id", sessionId)
        .limit(1);
      if (pendingError) throw new Error("Deleted order queue lookup failed");
      if (pending?.length)
        throw new Error("Deleted order folders await cleanup");
      return;
    }

    for (const order of orders) {
      await removeOrderFiles(admin, order.id);
      const { error: deleteError } = await admin
        .from("orders")
        .delete()
        .eq("id", order.id)
        .eq("demo_session_id", sessionId);
      if (deleteError)
        throw new Error("Cleanup order database deletion failed");
    }
  }
  throw new Error("Too many orders: cleanup requires another batch");
}

export async function processDemoCleanupJobs() {
  const admin = createAdminClient();
  const { error: enqueueError } = await admin.rpc(
    "demo_enqueue_expired_session_cleanup",
  );
  if (enqueueError) throw new Error("Cannot enqueue expired sessions");
  await cleanupDeletedOrderFolders(admin);
  await cleanupAbandonedAdminUploads(admin);
  const { data: jobs, error } = await admin.rpc("demo_claim_cleanup_jobs", {
    p_max: 2,
  });
  if (error) throw new Error("Cannot claim cleanup jobs");
  const outcome = { processed: 0, failed: 0 };
  for (const job of jobs ?? []) {
    let failure: string | null = null;
    try {
      await cleanupSession(admin, job.session_id);
    } catch (error) {
      failure = error instanceof Error ? error.message : "Unknown failure";
      console.error("Demo cleanup failed", {
        jobId: job.job_id,
        reason: failure,
      });
    }
    const { data: finished, error: finishError } = await admin.rpc(
      "demo_finish_cleanup_job",
      {
        p_job_id: job.job_id,
        p_lease_token: job.lease_token,
        p_success: failure === null,
        p_error: failure,
      },
    );
    if (finishError || finished !== true)
      throw new Error("Cleanup job acknowledgement failed");
    if (failure) outcome.failed++;
    else outcome.processed++;
  }
  return outcome;
}
