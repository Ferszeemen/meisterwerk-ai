import type { SupabaseClient } from "@supabase/supabase-js";

import {
  ADMIN_ATTACHMENT_STORAGE_BUCKET,
  validateConfirmAdminAttachmentUpload,
  type ConfirmAdminAttachmentUploadBody,
} from "./upload-validation";

type ConfirmAdminAttachmentUploadResult =
  | {
      ok: true;
      alreadyConfirmed: boolean;
      attachmentId: string;
    }
  | {
      ok: false;
      status: 400 | 404 | 409 | 500;
      error: string;
    };

export async function confirmAdminAttachmentUpload(
  adminClient: SupabaseClient,
  orderId: string,
  body: ConfirmAdminAttachmentUploadBody,
  sessionId: string,
): Promise<ConfirmAdminAttachmentUploadResult> {
  const validation = validateConfirmAdminAttachmentUpload(orderId, body);

  if (!validation.ok) {
    return {
      ok: false,
      status: 400,
      error: validation.error,
    };
  }

  const {
    attachmentId,
    storagePath,
    originalName,
    mimeType,
    sizeBytes,
    attachmentType,
  } = validation.data;

  const { data: order, error: orderError } = await adminClient
    .from("orders")
    .select("id")
    .eq("id", orderId)
    .eq("demo_session_id", sessionId)
    .maybeSingle();

  if (orderError) {
    console.error("Admin upload confirmation order lookup failed:", orderError);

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

  const { data: reservation, error: reservationError } = await adminClient
    .from("demo_admin_upload_reservations")
    .select(
      "id,storage_path,mime_type,size_bytes,order_id,deleted_at,created_at",
    )
    .eq("id", attachmentId)
    .eq("session_id", sessionId)
    .maybeSingle();
  if (reservationError) {
    console.error(
      "Admin upload reservation lookup failed:",
      reservationError.code,
    );
    return {
      ok: false,
      status: 500,
      error: "Upload-Reservierung konnte nicht geprüft werden.",
    };
  }
  if (
    !reservation ||
    reservation.deleted_at !== null ||
    reservation.order_id !== orderId ||
    reservation.storage_path !== storagePath ||
    reservation.mime_type !== mimeType ||
    Number(reservation.size_bytes) !== sizeBytes
  ) {
    return {
      ok: false,
      status: 409,
      error: "Keine passende Upload-Reservierung gefunden.",
    };
  }

  const { data: existingAttachment, error: existingError } = await adminClient
    .from("attachments")
    .select(
      `
      id,
      order_id,
      storage_path,
      attachment_type
    `,
    )
    .eq("id", attachmentId)
    .maybeSingle();

  if (existingError) {
    console.error("Existing attachment lookup failed:", existingError);

    return {
      ok: false,
      status: 500,
      error: "Die Datei konnte nicht geprüft werden.",
    };
  }

  if (existingAttachment) {
    if (
      existingAttachment.order_id !== orderId ||
      existingAttachment.storage_path !== storagePath ||
      existingAttachment.attachment_type !== attachmentType
    ) {
      return {
        ok: false,
        status: 409,
        error: "Die vorhandene Datei stimmt nicht mit dem Upload überein.",
      };
    }

    const { data: confirmed, error: confirmError } = await adminClient.rpc(
      "demo_confirm_admin_upload",
      { p_attachment_id: attachmentId, p_session_id: sessionId },
    );
    if (confirmError || confirmed !== true) {
      return {
        ok: false,
        status: 500,
        error: "Upload-Bestätigung fehlgeschlagen.",
      };
    }
    return {
      ok: true,
      alreadyConfirmed: true,
      attachmentId: existingAttachment.id,
    };
  }

  if (Date.now() >= new Date(reservation.created_at).getTime() + 130 * 60_000) {
    return {
      ok: false,
      status: 409,
      error:
        "Der Upload ist abgelaufen. Bitte laden Sie die Datei erneut hoch.",
    };
  }

  const fileName = storagePath.split("/").at(-1);

  if (!fileName) {
    return {
      ok: false,
      status: 400,
      error: "Ungültiger Speicherpfad.",
    };
  }

  const { data: storedFiles, error: storageCheckError } =
    await adminClient.storage
      .from(ADMIN_ATTACHMENT_STORAGE_BUCKET)
      .list(orderId, {
        search: fileName,
        limit: 10,
      });

  if (storageCheckError) {
    console.error(
      "Admin uploaded file verification failed:",
      storageCheckError,
    );

    return {
      ok: false,
      status: 500,
      error: "Die hochgeladene Datei konnte nicht geprüft werden.",
    };
  }

  const storedFile = storedFiles?.find((file) => file.name === fileName);

  if (!storedFile) {
    return {
      ok: false,
      status: 400,
      error: "Die hochgeladene Datei wurde nicht gefunden.",
    };
  }

  const storedSize =
    typeof storedFile.metadata?.size === "number"
      ? storedFile.metadata.size
      : null;

  if (storedSize === null || storedSize !== sizeBytes) {
    return {
      ok: false,
      status: 400,
      error: "Die Dateigröße stimmt nicht mit dem Upload überein.",
    };
  }

  const storedMime = storedFile.metadata?.mimetype;
  if (typeof storedMime !== "string" || storedMime.toLowerCase() !== mimeType) {
    return {
      ok: false,
      status: 400,
      error: "Der gespeicherte MIME-Typ stimmt nicht mit dem Upload überein.",
    };
  }

  const { error: insertError } = await adminClient.from("attachments").insert({
    id: attachmentId,
    order_id: orderId,

    original_name: originalName,
    storage_path: storagePath,

    mime_type: mimeType,
    size_bytes: sizeBytes,

    attachment_type: attachmentType,

    uploaded_by: "admin",

    thumbnail_path: null,
  });

  if (insertError) {
    console.error("Admin attachment insert failed:", insertError);

    return {
      ok: false,
      status: 500,
      error:
        "Die Datei wurde hochgeladen, konnte aber nicht gespeichert werden.",
    };
  }

  const { data: confirmed, error: confirmError } = await adminClient.rpc(
    "demo_confirm_admin_upload",
    { p_attachment_id: attachmentId, p_session_id: sessionId },
  );
  if (confirmError || confirmed !== true) {
    console.error(
      "Admin upload accounting confirmation failed:",
      confirmError?.code,
    );
    return {
      ok: false,
      status: 500,
      error: "Datei gespeichert; Upload-Bestätigung bitte erneut versuchen.",
    };
  }

  return {
    ok: true,
    alreadyConfirmed: false,
    attachmentId,
  };
}
