import sharp from "sharp";

import { createAdminClient } from "@/lib/supabase/admin";

const ORIGINALS_BUCKET = "order-attachments";
const THUMBNAILS_BUCKET = "order-thumbnails";

const THUMBNAIL_MAX_SIZE = 600;
const THUMBNAIL_QUALITY = 78;

type CreateThumbnailInput = {
  orderId: string;
  attachmentId: string;
  storagePath: string;
};

type CreateThumbnailResult = {
  thumbnailPath: string;
};

export async function createThumbnail({
  orderId,
  attachmentId,
  storagePath,
}: CreateThumbnailInput): Promise<CreateThumbnailResult> {
  const supabase = createAdminClient();

  const { data: originalFile, error: downloadError } = await supabase.storage
    .from(ORIGINALS_BUCKET)
    .download(storagePath);

  if (downloadError || !originalFile) {
    throw new Error(
      `Original image could not be downloaded: ${
        downloadError?.message ?? storagePath
      }`,
    );
  }

  const originalBuffer = Buffer.from(await originalFile.arrayBuffer());

  let thumbnailBuffer: Buffer;

  try {
    thumbnailBuffer = await sharp(originalBuffer)
      .rotate()
      .resize({
        width: THUMBNAIL_MAX_SIZE,
        height: THUMBNAIL_MAX_SIZE,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: THUMBNAIL_QUALITY,
      })
      .toBuffer();
  } catch (error) {
    throw new Error(`Thumbnail could not be generated for ${storagePath}`, {
      cause: error,
    });
  }

  const thumbnailPath = `${orderId}/${attachmentId}.webp`;

  const { error: uploadError } = await supabase.storage
    .from(THUMBNAILS_BUCKET)
    .upload(thumbnailPath, thumbnailBuffer, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Thumbnail could not be uploaded: ${uploadError.message}`);
  }

  return {
    thumbnailPath,
  };
}
