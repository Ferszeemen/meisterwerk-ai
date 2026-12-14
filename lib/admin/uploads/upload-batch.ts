import { UPLOAD_CONCURRENCY } from "./constants";

import type { SelectedFile } from "./types";

import { getApiError, readJson, uploadAdminFile } from "./upload-file";

type UploadBatchCallbacks = {
  onFileUploading?: (file: SelectedFile) => void;

  onFileSuccess?: (file: SelectedFile, successfulCount: number) => void;

  onFileError?: (
    file: SelectedFile,
    error: string,
    failedCount: number,
  ) => void;

  onFileCompleted?: (completedCount: number) => void;
};

type UploadBatchOptions = {
  orderId: string;
  files: SelectedFile[];
  callbacks?: UploadBatchCallbacks;
};

export type UploadBatchResult = {
  successfulCount: number;
  failedCount: number;
  failedIds: Set<string>;
  recountError: string | null;
};

export async function uploadAdminBatch({
  orderId,
  files,
  callbacks = {},
}: UploadBatchOptions): Promise<UploadBatchResult> {
  let completedCount = 0;
  let successfulCount = 0;
  let failedCount = 0;

  let successfulPhotoCount = 0;

  const failedIds = new Set<string>();

  let nextIndex = 0;

  async function worker() {
    while (true) {
      const index = nextIndex;

      nextIndex += 1;

      if (index >= files.length) {
        return;
      }

      const file = files[index];

      callbacks.onFileUploading?.(file);

      try {
        await uploadAdminFile(orderId, file);

        successfulCount += 1;

        if (file.type === "photo") {
          successfulPhotoCount += 1;
        }

        callbacks.onFileSuccess?.(file, successfulCount);
      } catch (error) {
        failedCount += 1;

        failedIds.add(file.id);

        const message =
          error instanceof Error ? error.message : "Upload fehlgeschlagen.";

        callbacks.onFileError?.(file, message, failedCount);

        console.error(`Admin upload failed for ${file.file.name}:`, error);
      } finally {
        completedCount += 1;

        callbacks.onFileCompleted?.(completedCount);
      }
    }
  }

  const workerCount = Math.min(UPLOAD_CONCURRENCY, files.length);

  await Promise.all(
    Array.from(
      {
        length: workerCount,
      },
      () => worker(),
    ),
  );

  const recountError = await recountPhotos(orderId);

  if (successfulPhotoCount > 0) {
    await generateThumbnails(orderId);
  }

  return {
    successfulCount,
    failedCount,
    failedIds,
    recountError,
  };
}

async function recountPhotos(orderId: string): Promise<string | null> {
  try {
    const response = await fetch(
      `/api/admin/orders/${orderId}/attachments/recount`,
      {
        method: "POST",
      },
    );

    const data = await readJson(response);

    if (!response.ok) {
      console.error("Admin photo recount failed:", data);

      return getApiError(
        data,
        "Die Fotoanzahl konnte nicht aktualisiert werden.",
      );
    }

    return null;
  } catch (error) {
    console.error("Admin photo recount failed:", error);

    return "Die Dateien wurden verarbeitet, aber die Fotoanzahl konnte nicht aktualisiert werden.";
  }
}

async function generateThumbnails(orderId: string) {
  try {
    const response = await fetch(`/api/admin/orders/${orderId}/thumbnails`, {
      method: "POST",
    });

    if (!response.ok) {
      const data = await readJson(response);

      console.error("Admin thumbnail generation failed:", data);
    }
  } catch (error) {
    console.error("Admin thumbnail generation failed:", error);
  }
}
