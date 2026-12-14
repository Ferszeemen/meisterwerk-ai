import { createAdminClient } from "@/lib/supabase/admin";
import { createThumbnail } from "@/lib/server/orders/thumbnails/create-thumbnail";

type GenerateOrderThumbnailsResult = {
  total: number;
  generated: number;
  skipped: number;
  failed: number;
};

const inFlight = new Map<string, Promise<GenerateOrderThumbnailsResult>>();

export async function generateOrderThumbnails(
  orderId: string,
): Promise<GenerateOrderThumbnailsResult> {
  const existing = inFlight.get(orderId);
  if (existing) return existing;

  const job = generateThumbnailsOnce(orderId);
  inFlight.set(orderId, job);
  try {
    return await job;
  } finally {
    if (inFlight.get(orderId) === job) inFlight.delete(orderId);
  }
}

async function generateThumbnailsOnce(
  orderId: string,
): Promise<GenerateOrderThumbnailsResult> {
  const supabase = createAdminClient();

  const { data: attachments, error: attachmentsError } = await supabase
    .from("attachments")
    .select(
      `
        id,
        storage_path,
        thumbnail_path
      `,
    )
    .eq("order_id", orderId)
    .eq("attachment_type", "photo")
    .order("created_at", { ascending: true });

  if (attachmentsError) {
    throw new Error(
      `Attachments could not be loaded: ${attachmentsError.message}`,
    );
  }

  const attachmentList = attachments ?? [];

  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (const attachment of attachmentList) {
    if (attachment.thumbnail_path) {
      skipped++;
      continue;
    }

    try {
      const { thumbnailPath } = await createThumbnail({
        orderId,
        attachmentId: attachment.id,
        storagePath: attachment.storage_path,
      });

      const { error: updateError } = await supabase
        .from("attachments")
        .update({
          thumbnail_path: thumbnailPath,
        })
        .eq("id", attachment.id)
        .eq("order_id", orderId);

      if (updateError) {
        throw new Error(
          `Thumbnail path could not be saved: ${updateError.message}`,
        );
      }

      generated++;
    } catch (error) {
      failed++;

      console.error(
        `Thumbnail generation failed for attachment ${attachment.id}:`,
        error,
      );
    }
  }

  return {
    total: attachmentList.length,
    generated,
    skipped,
    failed,
  };
}

