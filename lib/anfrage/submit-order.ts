import { uploadFileWithTus } from "@/lib/anfrage/upload-file-tus";

import type {
  AnfrageDraft,
  UploadFile,
  UploadPlanItem,
} from "@/lib/anfrage/types";

type SubmitOrderOptions = {
  draft: AnfrageDraft;
  photos: File[];
  documents: File[];
  idempotencyKey: string;

  onProgress: (progress: number) => void;
  onStatus: (status: string) => void;
};

export type SubmitOrderResult =
  | {
      status: "success";
    }
  | {
      status: "recovery-conflict";
    };

export async function submitOrder({
  draft,
  photos,
  documents,
  idempotencyKey,
  onProgress,
  onStatus,
}: SubmitOrderOptions): Promise<SubmitOrderResult> {
  const uploadFiles: UploadFile[] = [
    ...photos.map((file) => ({
      file,
      attachmentType: "photo" as const,
    })),

    ...documents.map((file) => ({
      file,
      attachmentType: "document" as const,
    })),
  ];

  const payload = {
    name: draft.name.trim(),
    phone: draft.phone.trim(),
    email: draft.email.trim(),
    plz: draft.plz.trim(),
    location: draft.location.trim(),
    description: draft.description.trim(),

    idempotencyKey,

    files: uploadFiles.map(({ file, attachmentType }) => ({
      name: file.name,
      type: file.type,
      size: file.size,
      attachmentType,
    })),
  };

  const response = await fetch("/api/orders", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (response.status === 409 && result.code === "UPLOAD_PLAN_MISMATCH") {
    return {
      status: "recovery-conflict",
    };
  }

  if (!response.ok) {
    throw new Error(
      result.error ||
        `Die Anfrage konnte nicht erstellt werden. HTTP ${response.status}`,
    );
  }

  if (result.alreadyFinalized) {
    return {
      status: "success",
    };
  }

  if (!Array.isArray(result.uploads)) {
    throw new Error("Die Upload-Informationen fehlen.");
  }

  if (result.uploads.length !== uploadFiles.length) {
    throw new Error(
      "Der gespeicherte Upload-Plan stimmt nicht mit den ausgewählten Dateien überein.",
    );
  }

  const uploads = result.uploads as UploadPlanItem[];

  let completed = uploads.filter((item) => item.alreadyUploaded).length;

  if (uploadFiles.length > 0) {
    onProgress(Math.round((completed / uploadFiles.length) * 100));
  }

  for (let index = 0; index < uploadFiles.length; index++) {
    const { file, attachmentType } = uploadFiles[index];

    const uploadInfo = uploads[index];

    if (
      uploadInfo.position !== index ||
      uploadInfo.originalName !== file.name ||
      uploadInfo.mimeType !== file.type ||
      Number(uploadInfo.sizeBytes) !== file.size ||
      uploadInfo.attachmentType !== attachmentType
    ) {
      throw new Error(
        `Die Upload-Daten für "${file.name}" stimmen nicht überein.`,
      );
    }

    if (uploadInfo.alreadyUploaded) {
      onStatus(
        `Bereits hochgeladene Dateien werden übernommen (${completed}/${uploadFiles.length})...`,
      );

      continue;
    }

    if (!uploadInfo.token) {
      throw new Error(`Upload-Token für "${file.name}" fehlt.`);
    }

    onStatus(
      `Dateien werden hochgeladen (${completed}/${uploadFiles.length})...`,
    );

    await uploadFileWithTus({
      file,

      uploadInfo: {
        storagePath: uploadInfo.storagePath,
        token: uploadInfo.token,
      },

      onProgress(filePercentage: number) {
        const overall =
          ((completed + filePercentage / 100) / uploadFiles.length) * 100;

        onProgress(Math.round(overall));
      },
    });

    completed += 1;

    onProgress(Math.round((completed / uploadFiles.length) * 100));
  }

  onProgress(100);

  onStatus("Upload wird überprüft...");

  const finalizeResponse = await fetch(
    `/api/orders/${result.orderId}/finalize`,
    {
      method: "POST",
    },
  );

  const finalizeResult = await finalizeResponse.json();

  if (!finalizeResponse.ok) {
    throw new Error(
      finalizeResult.error || "Die Anfrage konnte nicht abgeschlossen werden.",
    );
  }

  onStatus("Anfrage erfolgreich übermittelt.");

  return {
    status: "success",
  };
}
