import type { SupabaseClient } from "@supabase/supabase-js";

const ORIGINALS_BUCKET = "order-attachments";
const THUMBNAILS_BUCKET = "order-thumbnails";

type DeleteAdminAttachmentResult =
  | {
      ok: true;
      deletedAttachmentId: string;
      attachmentType: string;
      imageCount: number | null;
    }
  | {
      ok: false;
      status: 404 | 500;
      error: string;
    };

export async function deleteAdminAttachment(
  adminClient: SupabaseClient,
  orderId: string,
  attachmentId: string,
): Promise<DeleteAdminAttachmentResult> {
  const { data: attachment, error: attachmentError } = await adminClient
    .from("attachments")
    .select(
      `
      id,
      order_id,
      storage_path,
      thumbnail_path,
      attachment_type
    `,
    )
    .eq("id", attachmentId)
    .eq("order_id", orderId)
    .maybeSingle();

  if (attachmentError) {
    console.error("Attachment loading failed:", attachmentError);

    return {
      ok: false,
      status: 500,
      error: "Die Datei konnte nicht geladen werden.",
    };
  }

  if (!attachment) {
    return {
      ok: false,
      status: 404,
      error: "Datei nicht gefunden.",
    };
  }

  const { error: originalDeleteError } = await adminClient.storage
    .from(ORIGINALS_BUCKET)
    .remove([attachment.storage_path]);

  if (originalDeleteError) {
    console.error("Original attachment deletion failed:", originalDeleteError);

    return {
      ok: false,
      status: 500,
      error: "Die Datei konnte nicht aus dem Speicher gelöscht werden.",
    };
  }

  if (attachment.attachment_type === "photo" && attachment.thumbnail_path) {
    const { error: thumbnailDeleteError } = await adminClient.storage
      .from(THUMBNAILS_BUCKET)
      .remove([attachment.thumbnail_path]);

    if (thumbnailDeleteError) {
      console.error("Thumbnail deletion failed:", thumbnailDeleteError);

      return {
        ok: false,
        status: 500,
        error: "Das Vorschaubild konnte nicht gelöscht werden.",
      };
    }
  }

  const { error: databaseDeleteError } = await adminClient
    .from("attachments")
    .delete()
    .eq("id", attachment.id)
    .eq("order_id", orderId);

  if (databaseDeleteError) {
    console.error("Attachment database deletion failed:", databaseDeleteError);

    return {
      ok: false,
      status: 500,
      error: "Der Dateieintrag konnte nicht gelöscht werden.",
    };
  }

  let imageCount: number | null = null;

  if (attachment.attachment_type === "photo") {
    const { count, error: countError } = await adminClient
      .from("attachments")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("order_id", orderId)
      .eq("attachment_type", "photo");

    if (countError) {
      console.error("Photo recount after deletion failed:", countError);

      return {
        ok: false,
        status: 500,
        error:
          "Die Datei wurde gelöscht, aber die Fotoanzahl konnte nicht aktualisiert werden.",
      };
    }

    imageCount = count ?? 0;

    const { error: orderUpdateError } = await adminClient
      .from("orders")
      .update({
        image_count: imageCount,
      })
      .eq("id", orderId);

    if (orderUpdateError) {
      console.error("Order image_count update failed:", orderUpdateError);

      return {
        ok: false,
        status: 500,
        error:
          "Die Datei wurde gelöscht, aber die Fotoanzahl konnte nicht gespeichert werden.",
      };
    }
  }

  return {
    ok: true,
    deletedAttachmentId: attachment.id,
    attachmentType: attachment.attachment_type,
    imageCount,
  };
}
