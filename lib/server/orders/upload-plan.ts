import { createAdminClient } from "@/lib/supabase/admin";

import { ORDER_STORAGE_BUCKET } from "@/lib/server/orders/constants";

import type {
  IncomingFile,
  OrderUpload,
  PendingUpload,
} from "@/lib/server/orders/types";

type SupabaseAdminClient = ReturnType<typeof createAdminClient>;

export function uploadPlanMatchesFiles(
  uploads: PendingUpload[],
  files: IncomingFile[],
): boolean {
  if (uploads.length !== files.length) {
    return false;
  }

  return uploads.every((upload, index) => {
    const file = files[index];

    return (
      upload.position === index &&
      upload.original_name === file.name &&
      upload.mime_type === file.type &&
      Number(upload.size_bytes) === file.size &&
      upload.attachment_type === file.attachmentType
    );
  });
}

export async function getPendingUploads(
  supabase: SupabaseAdminClient,
  orderId: string,
): Promise<PendingUpload[]> {
  const { data, error } = await supabase
    .from("pending_uploads")
    .select(
      `
        id,
        order_id,
        original_name,
        storage_path,
        mime_type,
        size_bytes,
        position,
        attachment_type
      `,
    )
    .eq("order_id", orderId)
    .order("position", {
      ascending: true,
    });

  if (error) {
    throw new Error(`Pending uploads could not be loaded: ${error.message}`);
  }

  return (data ?? []) as PendingUpload[];
}

export async function createRecoveryUploadPlan(
  supabase: SupabaseAdminClient,
  pendingUploads: PendingUpload[],
): Promise<OrderUpload[]> {
  const uploads: OrderUpload[] = [];

  for (const pendingUpload of pendingUploads) {
    const { data: fileInfo, error: infoError } = await supabase.storage
      .from(ORDER_STORAGE_BUCKET)
      .info(pendingUpload.storage_path);

    if (!infoError && fileInfo) {
      const actualSize = Number(fileInfo.size);

      const actualContentType = fileInfo.contentType?.toLowerCase();

      const expectedContentType = pendingUpload.mime_type.toLowerCase();

      const sizeMatches =
        Number.isFinite(actualSize) &&
        actualSize === Number(pendingUpload.size_bytes);

      const mimeMatches =
        !actualContentType || actualContentType === expectedContentType;

      if (!sizeMatches || !mimeMatches) {
        throw new Error(
          `Existing storage object does not match upload plan: ${pendingUpload.storage_path}`,
        );
      }

      uploads.push({
        attachmentId: pendingUpload.id,
        position: pendingUpload.position,
        originalName: pendingUpload.original_name,
        mimeType: pendingUpload.mime_type,
        sizeBytes: Number(pendingUpload.size_bytes),
        storagePath: pendingUpload.storage_path,
        attachmentType: pendingUpload.attachment_type,
        alreadyUploaded: true,
        token: null,
      });

      continue;
    }

    const { data, error } = await supabase.storage
      .from(ORDER_STORAGE_BUCKET)
      .createSignedUploadUrl(pendingUpload.storage_path);

    if (error || !data) {
      throw new Error(
        `Signed upload URL could not be created for ${pendingUpload.storage_path}: ${error?.message ?? "unknown error"}`,
      );
    }

    uploads.push({
      attachmentId: pendingUpload.id,
      position: pendingUpload.position,
      originalName: pendingUpload.original_name,
      mimeType: pendingUpload.mime_type,
      sizeBytes: Number(pendingUpload.size_bytes),
      storagePath: pendingUpload.storage_path,
      attachmentType: pendingUpload.attachment_type,
      alreadyUploaded: false,
      token: data.token,
    });
  }

  return uploads;
}
