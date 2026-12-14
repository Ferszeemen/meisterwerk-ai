import { randomUUID } from "crypto";

import type { SupabaseClient } from "@supabase/supabase-js";

import {
  ADMIN_ATTACHMENT_STORAGE_BUCKET,
  validatePrepareAdminAttachmentUpload,
  type PrepareAdminAttachmentUploadBody,
} from "./upload-validation";

type PrepareAdminAttachmentUploadResult =
  | {
      ok: true;
      upload: {
        attachmentId: string;
        storagePath: string;
        token: string;
        signedUrl: string;
        originalName: string;
        mimeType: string;
        sizeBytes: number;
        attachmentType: "photo" | "document";
      };
    }
  | {
      ok: false;
      status: 400 | 404 | 409 | 500;
      error: string;
    };

export async function prepareAdminAttachmentUpload(
  adminClient: SupabaseClient,
  orderId: string,
  body: PrepareAdminAttachmentUploadBody,
  sessionId: string,
): Promise<PrepareAdminAttachmentUploadResult> {
  const { data: order, error: orderError } = await adminClient
    .from("orders")
    .select("id")
    .eq("id", orderId)
    .eq("demo_session_id", sessionId)
    .maybeSingle();

  if (orderError) {
    console.error("Admin upload order lookup failed:", orderError);

    return {
      ok: false,
      status: 500,
      error: "Der Auftrag konnte nicht geprüft werden.",
    };
  }

  if (!order) {
    return {
      ok: false,
      status: 404,
      error: "Auftrag nicht gefunden.",
    };
  }

  const validation = validatePrepareAdminAttachmentUpload(body);

  if (!validation.ok) {
    return {
      ok: false,
      status: 400,
      error: validation.error,
    };
  }

  const { fileName, mimeType, sizeBytes, attachmentType, extension } =
    validation.data;

  const attachmentId = randomUUID();

  const storagePath = `${orderId}/${attachmentId}.${extension}`;

  const { data: reserved, error: reserveError } = await adminClient.rpc(
    "demo_reserve_admin_upload",
    {
      p_session_id: sessionId,
      p_order_id: orderId,
      p_attachment_id: attachmentId,
      p_storage_path: storagePath,
      p_mime_type: mimeType,
      p_size_bytes: sizeBytes,
    },
  );

  if (reserveError) {
    console.error("Admin storage quota reservation failed:", reserveError.code);
    return {
      ok: false,
      status: 500,
      error: "Speicherplatz konnte nicht geprüft werden.",
    };
  }
  if (reserved !== true) {
    return {
      ok: false,
      status: 409,
      error:
        "Das Datei- oder Speicherlimit dieser Demo-Sitzung ist erreicht (100 Dateien, 200 MB).",
    };
  }

  const { data: signedUpload, error: signedUploadError } =
    await adminClient.storage
      .from(ADMIN_ATTACHMENT_STORAGE_BUCKET)
      .createSignedUploadUrl(storagePath);

  if (signedUploadError || !signedUpload) {
    console.error("Admin signed upload creation failed:", signedUploadError);

    const { error: releaseError } = await adminClient.rpc(
      "demo_release_admin_upload",
      {
        p_attachment_id: attachmentId,
        p_session_id: sessionId,
      },
    );
    if (releaseError)
      console.error(
        "Admin storage reservation release failed:",
        releaseError.code,
      );

    return {
      ok: false,
      status: 500,
      error: "Der Upload konnte nicht vorbereitet werden.",
    };
  }

  return {
    ok: true,
    upload: {
      attachmentId,
      storagePath,

      token: signedUpload.token,
      signedUrl: signedUpload.signedUrl,

      originalName: fileName,
      mimeType,
      sizeBytes,
      attachmentType,
    },
  };
}
