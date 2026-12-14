import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

const ORIGINALS_BUCKET = "order-attachments";
const THUMBNAILS_BUCKET = "order-thumbnails";
const SIGNED_URL_TTL = 60 * 10;

export async function getOrderAttachments(orderId: string, sessionId: string, expiresAt: string) {
  const supabase = createAdminClient();
  async function signPaths(bucket: string, paths: string[]) {
    const ttl = Math.min(SIGNED_URL_TTL, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000) - 5);
    if (!Number.isFinite(ttl) || ttl <= 0) return { data: null, error: null };
    return supabase.storage.from(bucket).createSignedUrls(paths, ttl);
  }
  const { data: ownedOrder, error: ownershipError } = await supabase
    .from("orders")
    .select("id")
    .eq("id", orderId)
    .eq("demo_session_id", sessionId)
    .maybeSingle();
  if (ownershipError || !ownedOrder) {
    return { photos: [], documents: [], loadError: true };
  }

  const { data: attachments, error: attachmentsError } = await supabase
    .from("attachments")
    .select(
      `
      id,
      original_name,
      storage_path,
      thumbnail_path,
      mime_type,
      size_bytes,
      attachment_type,
      uploaded_by,
      created_at
    `,
    )
    .eq("order_id", orderId)
    .order("created_at", {
      ascending: true,
    });

  if (attachmentsError) {
    console.error("Admin attachments loading failed:", attachmentsError);

    return {
      photos: [],
      documents: [],
      loadError: true,
    };
  }

  const attachmentList = attachments ?? [];

  const photoAttachments = attachmentList.filter(
    (attachment) => attachment.attachment_type === "photo",
  );

  const documentAttachments = attachmentList.filter(
    (attachment) => attachment.attachment_type === "document",
  );

  let photos = photoAttachments.map((attachment) => ({
    ...attachment,
    originalUrl: null as string | null,
    thumbnailUrl: null as string | null,
  }));

  if (photoAttachments.length > 0) {
    const originalPaths = photoAttachments.map(
      (attachment) => attachment.storage_path,
    );

    const { data: originalSignedUrls, error: originalSignedUrlsError } =
      await signPaths(ORIGINALS_BUCKET, originalPaths);

    if (originalSignedUrlsError) {
      console.error(
        "Signed photo URLs creation failed:",
        originalSignedUrlsError,
      );
    }

    const thumbnailAttachments = photoAttachments.filter(
      (
        attachment,
      ): attachment is typeof attachment & {
        thumbnail_path: string;
      } => Boolean(attachment.thumbnail_path),
    );

    const thumbnailPaths = thumbnailAttachments.map(
      (attachment) => attachment.thumbnail_path,
    );

    let thumbnailUrlByAttachmentId = new Map<string, string>();

    if (thumbnailPaths.length > 0) {
      const { data: thumbnailSignedUrls, error: thumbnailSignedUrlsError } =
        await signPaths(THUMBNAILS_BUCKET, thumbnailPaths);

      if (thumbnailSignedUrlsError) {
        console.error(
          "Signed thumbnail URLs creation failed:",
          thumbnailSignedUrlsError,
        );
      } else {
        thumbnailUrlByAttachmentId = new Map(
          thumbnailAttachments.flatMap((attachment, index) => {
            const signedUrl = thumbnailSignedUrls?.[index]?.signedUrl;

            if (!signedUrl) {
              return [];
            }

            return [[attachment.id, signedUrl] as [string, string]];
          }),
        );
      }
    }

    photos = photoAttachments.map((attachment, index) => {
      const originalUrl = originalSignedUrls?.[index]?.signedUrl ?? null;

      const generatedThumbnailUrl =
        thumbnailUrlByAttachmentId.get(attachment.id) ?? null;

      return {
        ...attachment,
        originalUrl,

        thumbnailUrl: generatedThumbnailUrl ?? originalUrl,
      };
    });
  }

  let documents = documentAttachments.map((attachment) => ({
    ...attachment,
    originalUrl: null as string | null,
  }));

  if (documentAttachments.length > 0) {
    const documentPaths = documentAttachments.map(
      (attachment) => attachment.storage_path,
    );

    const { data: documentSignedUrls, error: documentSignedUrlsError } =
      await signPaths(ORIGINALS_BUCKET, documentPaths);

    if (documentSignedUrlsError) {
      console.error(
        "Signed document URLs creation failed:",
        documentSignedUrlsError,
      );
    } else {
      documents = documentAttachments.map((attachment, index) => ({
        ...attachment,
        originalUrl: documentSignedUrls?.[index]?.signedUrl ?? null,
      }));
    }
  }

  return {
    photos,
    documents,
    loadError: false,
  };
}
