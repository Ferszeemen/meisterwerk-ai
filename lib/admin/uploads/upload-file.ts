import { createClient } from "@/lib/supabase/client";

import { STORAGE_BUCKET } from "./constants";

import type { ApiResponse, SelectedFile, UploadPlan } from "./types";

export async function uploadAdminFile(orderId: string, selected: SelectedFile) {
  const supabase = createClient();

  const prepareResponse = await fetch(
    `/api/admin/orders/${orderId}/attachments`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        fileName: selected.file.name,

        mimeType: selected.file.type,

        sizeBytes: selected.file.size,
      }),
    },
  );

  const prepareData = await readJson(prepareResponse);

  if (!prepareResponse.ok) {
    throw new Error(
      getApiError(prepareData, "Der Upload konnte nicht vorbereitet werden."),
    );
  }

  const upload = getUploadPlan(prepareData);

  if (!upload) {
    throw new Error("Der Server hat ungültige Upload-Daten zurückgegeben.");
  }

  const { error: storageError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .uploadToSignedUrl(upload.storagePath, upload.token, selected.file, {
      contentType: selected.file.type,

      upsert: false,
    });

  if (storageError) {
    throw new Error(
      `Upload von "${selected.file.name}" fehlgeschlagen: ${storageError.message}`,
    );
  }

  const confirmResponse = await fetch(
    `/api/admin/orders/${orderId}/attachments/confirm`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        attachmentId: upload.attachmentId,

        storagePath: upload.storagePath,

        originalName: upload.originalName,

        mimeType: upload.mimeType,

        sizeBytes: upload.sizeBytes,

        attachmentType: upload.attachmentType,
      }),
    },
  );

  const confirmData = await readJson(confirmResponse);

  if (!confirmResponse.ok) {
    throw new Error(
      getApiError(
        confirmData,
        `Die Datei "${selected.file.name}" konnte nicht bestätigt werden.`,
      ),
    );
  }
}

export async function readJson(response: Response): Promise<ApiResponse> {
  try {
    const data: unknown = await response.json();

    if (typeof data === "object" && data !== null && !Array.isArray(data)) {
      return data as ApiResponse;
    }

    return {};
  } catch {
    return {};
  }
}

export function getApiError(data: ApiResponse, fallback: string) {
  return typeof data.error === "string" ? data.error : fallback;
}

function getUploadPlan(data: ApiResponse): UploadPlan | null {
  const upload = data.upload;

  if (typeof upload !== "object" || upload === null || Array.isArray(upload)) {
    return null;
  }

  const candidate = upload as Record<string, unknown>;

  if (
    typeof candidate.attachmentId !== "string" ||
    typeof candidate.storagePath !== "string" ||
    typeof candidate.token !== "string" ||
    typeof candidate.signedUrl !== "string" ||
    typeof candidate.originalName !== "string" ||
    typeof candidate.mimeType !== "string" ||
    typeof candidate.sizeBytes !== "number" ||
    (candidate.attachmentType !== "photo" &&
      candidate.attachmentType !== "document")
  ) {
    return null;
  }

  return {
    attachmentId: candidate.attachmentId,

    storagePath: candidate.storagePath,

    token: candidate.token,

    signedUrl: candidate.signedUrl,

    originalName: candidate.originalName,

    mimeType: candidate.mimeType,

    sizeBytes: candidate.sizeBytes,

    attachmentType: candidate.attachmentType,
  };
}
