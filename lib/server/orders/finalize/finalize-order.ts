import { createAdminClient } from "@/lib/supabase/admin";

import type { PendingUpload } from "@/lib/server/orders/types";

import { verifyOrderUploads } from "@/lib/server/orders/finalize/storage-verification";

import { scheduleThumbnailGeneration } from "@/lib/server/orders/finalize/thumbnail-generation";

type FinalizeOrderResult =
  | {
      ok: true;
      status: 200;
      data:
        | {
            success: true;
            alreadyFinalized: true;
            orderId: string;
            imageCount: number;
          }
        | {
            success: true;
            alreadyFinalized: false;
            orderId: string;
            imageCount: number;
            intakeStatus: "ready";
          };
    }
  | {
      ok: false;
      status: 404 | 409 | 500;
      error: string;
    };

export async function finalizeOrder(
  orderId: string,
  sessionId: string,
): Promise<FinalizeOrderResult> {
  const supabase = createAdminClient();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, intake_status, expected_image_count, image_count")
    .eq("id", orderId)
    .eq("demo_session_id", sessionId)
    .maybeSingle();

  if (orderError) {
    console.error("Finalize order lookup failed:", orderError);

    return {
      ok: false,
      status: 500,
      error: "Die Anfrage konnte nicht überprüft werden.",
    };
  }

  if (!order) {
    return {
      ok: false,
      status: 404,
      error: "Die Anfrage wurde nicht gefunden.",
    };
  }

  if (order.intake_status === "ready") {
    scheduleThumbnailGeneration(orderId);

    return {
      ok: true,
      status: 200,
      data: {
        success: true,
        alreadyFinalized: true,
        orderId: order.id,
        imageCount: order.image_count,
      },
    };
  }

  const { data: pendingUploads, error: pendingError } = await supabase
    .from("pending_uploads")
    .select(
      "id, order_id, original_name, storage_path, mime_type, size_bytes, position, attachment_type",
    )
    .eq("order_id", orderId)
    .order("position", {
      ascending: true,
    });

  if (pendingError) {
    console.error("Pending uploads lookup failed:", pendingError);

    return {
      ok: false,
      status: 500,
      error: "Die hochgeladenen Dateien konnten nicht überprüft werden.",
    };
  }

  const uploads = (pendingUploads ?? []) as PendingUpload[];

  const photoUploads = uploads.filter(
    (upload) => upload.attachment_type === "photo",
  );

  if (photoUploads.length !== order.expected_image_count) {
    console.error("Expected image count mismatch:", {
      orderId,
      expected: order.expected_image_count,
      actualPhotos: photoUploads.length,
      totalUploads: uploads.length,
    });

    return {
      ok: false,
      status: 409,
      error:
        "Die Anzahl der vorbereiteten Fotos stimmt nicht mit der Anfrage überein.",
    };
  }

  const verification = await verifyOrderUploads(supabase, orderId, uploads);

  if (!verification.ok) {
    return {
      ok: false,
      status: verification.status,
      error: verification.error,
    };
  }

  const attachments = uploads.map((upload) => ({
    id: upload.id,
    order_id: orderId,

    original_name: upload.original_name,

    storage_path: upload.storage_path,

    mime_type: upload.mime_type,

    size_bytes: Number(upload.size_bytes),

    attachment_type: upload.attachment_type,

    uploaded_by: "customer",
  }));

  if (attachments.length > 0) {
    const { error: attachmentError } = await supabase
      .from("attachments")
      .upsert(attachments, {
        onConflict: "id",
        ignoreDuplicates: true,
      });

    if (attachmentError) {
      console.error("Attachment finalization failed:", attachmentError);

      return {
        ok: false,
        status: 500,
        error: "Die Dateien konnten nicht abgeschlossen werden.",
      };
    }
  }

  const imageCount = photoUploads.length;

  const { data: readyOrder, error: readyError } = await supabase
    .from("orders")
    .update({
      image_count: imageCount,

      intake_status: "ready",

      upload_completed_at: new Date().toISOString(),
    })
    .eq("id", orderId)
    .eq("demo_session_id", sessionId)
    .eq("intake_status", "uploading")
    .select("id")
    .maybeSingle();

  if (readyError) {
    console.error("Order ready update failed:", readyError);

    return {
      ok: false,
      status: 500,
      error: "Die Anfrage konnte nicht abgeschlossen werden.",
    };
  }

  if (!readyOrder) {
    const { data: current, error: currentError } = await supabase
      .from("orders")
      .select("id, intake_status, image_count")
      .eq("id", orderId)
      .eq("demo_session_id", sessionId)
      .maybeSingle();
    if (currentError) {
      return { ok: false, status: 500, error: "Die Anfrage konnte nicht überprüft werden." };
    }
    if (!current) {
      return { ok: false, status: 404, error: "Die Anfrage wurde nicht gefunden." };
    }
    if (current.intake_status !== "ready") {
      return { ok: false, status: 409, error: "Die Anfrage konnte nicht abgeschlossen werden." };
    }
    scheduleThumbnailGeneration(orderId);
    return {
      ok: true, status: 200,
      data: { success: true, alreadyFinalized: true, orderId: current.id, imageCount: current.image_count },
    };
  }

  const { error: cleanupError } = await supabase
    .from("pending_uploads")
    .delete()
    .eq("order_id", orderId);

  if (cleanupError) {
    console.error("Pending upload cleanup failed:", cleanupError);
  }

  scheduleThumbnailGeneration(orderId);

  return {
    ok: true,
    status: 200,
    data: {
      success: true,
      alreadyFinalized: false,
      orderId,
      imageCount,
      intakeStatus: "ready",
    },
  };
}
