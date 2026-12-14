import { createAdminClient } from "@/lib/supabase/admin";

import { ORDER_STORAGE_BUCKET } from "@/lib/server/orders/constants";

import type { PendingUpload } from "@/lib/server/orders/types";

type SupabaseAdminClient = ReturnType<typeof createAdminClient>;

export type UploadVerificationResult =
  | {
      ok: true;
    }
  | {
      ok: false;
      error: string;
      status: 409;
    };

export async function verifyOrderUploads(
  supabase: SupabaseAdminClient,
  orderId: string,
  uploads: PendingUpload[],
): Promise<UploadVerificationResult> {
  for (const upload of uploads) {
    const { data: fileInfo, error: infoError } = await supabase.storage
      .from(ORDER_STORAGE_BUCKET)
      .info(upload.storage_path);

    if (infoError || !fileInfo) {
      console.error("Storage object verification failed:", {
        orderId,
        storagePath: upload.storage_path,
        error: infoError,
      });

      return {
        ok: false,
        error:
          "Mindestens eine Datei wurde noch nicht vollständig hochgeladen.",
        status: 409,
      };
    }

    const actualSize = Number(fileInfo.size);

    if (
      !Number.isFinite(actualSize) ||
      actualSize !== Number(upload.size_bytes)
    ) {
      console.error("Storage size mismatch:", {
        orderId,
        storagePath: upload.storage_path,
        expected: Number(upload.size_bytes),
        actual: actualSize,
      });

      return {
        ok: false,
        error:
          "Mindestens eine hochgeladene Datei ist unvollständig oder beschädigt.",
        status: 409,
      };
    }

    const actualContentType = fileInfo.contentType?.toLowerCase();

    const expectedContentType = upload.mime_type.toLowerCase();

    if (actualContentType && actualContentType !== expectedContentType) {
      console.error("Storage MIME mismatch:", {
        orderId,
        storagePath: upload.storage_path,
        expected: expectedContentType,
        actual: actualContentType,
      });

      return {
        ok: false,
        error:
          "Mindestens eine hochgeladene Datei hat einen ungültigen Dateityp.",
        status: 409,
      };
    }
  }

  return {
    ok: true,
  };
}
