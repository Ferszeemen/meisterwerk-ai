const MAX_FILE_NAME_LENGTH = 500;

export const ADMIN_ATTACHMENT_STORAGE_BUCKET = "order-attachments";

export const MAX_ADMIN_PHOTO_SIZE = 10 * 1024 * 1024;

export const MAX_ADMIN_DOCUMENT_SIZE = 20 * 1024 * 1024;

export const ADMIN_ATTACHMENT_TYPES = {
  "image/jpeg": {
    attachmentType: "photo",
    extension: "jpg",
  },
  "image/png": {
    attachmentType: "photo",
    extension: "png",
  },
  "application/pdf": {
    attachmentType: "document",
    extension: "pdf",
  },
} as const;

export type AdminAttachmentMimeType = keyof typeof ADMIN_ATTACHMENT_TYPES;

export type AdminAttachmentType =
  (typeof ADMIN_ATTACHMENT_TYPES)[AdminAttachmentMimeType]["attachmentType"];

export type PrepareAdminAttachmentUploadBody = {
  fileName?: unknown;
  mimeType?: unknown;
  sizeBytes?: unknown;
};

export type ConfirmAdminAttachmentUploadBody = {
  attachmentId?: unknown;
  storagePath?: unknown;
  originalName?: unknown;
  mimeType?: unknown;
  sizeBytes?: unknown;
  attachmentType?: unknown;
};

type ValidatedPrepareUpload = {
  fileName: string;
  mimeType: AdminAttachmentMimeType;
  sizeBytes: number;
  attachmentType: AdminAttachmentType;
  extension: "jpg" | "png" | "pdf";
};

type ValidatedConfirmUpload = {
  attachmentId: string;
  storagePath: string;
  originalName: string;
  mimeType: AdminAttachmentMimeType;
  sizeBytes: number;
  attachmentType: AdminAttachmentType;
};

type ValidationResult<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error: string;
    };

export function validatePrepareAdminAttachmentUpload(
  body: PrepareAdminAttachmentUploadBody,
): ValidationResult<ValidatedPrepareUpload> {
  if (
    typeof body.fileName !== "string" ||
    typeof body.mimeType !== "string" ||
    typeof body.sizeBytes !== "number"
  ) {
    return {
      ok: false,
      error: "Ungültige Dateiinformationen.",
    };
  }

  const fileName = body.fileName.trim();
  const mimeType = body.mimeType.trim();

  if (!fileName || fileName.length > MAX_FILE_NAME_LENGTH) {
    return {
      ok: false,
      error: "Ungültiger Dateiname.",
    };
  }

  if (!isAdminAttachmentMimeType(mimeType)) {
    return {
      ok: false,
      error: "Nur JPG, PNG und PDF sind erlaubt.",
    };
  }

  const typeConfig = ADMIN_ATTACHMENT_TYPES[mimeType];

  if (!Number.isInteger(body.sizeBytes) || body.sizeBytes <= 0) {
    return {
      ok: false,
      error: "Ungültige Dateigröße.",
    };
  }

  const maxSize = getMaxSize(typeConfig.attachmentType);

  if (body.sizeBytes > maxSize) {
    return {
      ok: false,
      error:
        typeConfig.attachmentType === "photo"
          ? "Fotos dürfen maximal 10 MB groß sein."
          : "PDF-Dateien dürfen maximal 20 MB groß sein.",
    };
  }

  return {
    ok: true,
    data: {
      fileName,
      mimeType,
      sizeBytes: body.sizeBytes,
      attachmentType: typeConfig.attachmentType,
      extension: typeConfig.extension,
    },
  };
}

export function validateConfirmAdminAttachmentUpload(
  orderId: string,
  body: ConfirmAdminAttachmentUploadBody,
): ValidationResult<ValidatedConfirmUpload> {
  if (
    typeof body.attachmentId !== "string" ||
    typeof body.storagePath !== "string" ||
    typeof body.originalName !== "string" ||
    typeof body.mimeType !== "string" ||
    typeof body.sizeBytes !== "number" ||
    typeof body.attachmentType !== "string"
  ) {
    return {
      ok: false,
      error: "Ungültige Upload-Daten.",
    };
  }

  const attachmentId = body.attachmentId.trim();

  const storagePath = body.storagePath.trim();

  const originalName = body.originalName.trim();

  const mimeType = body.mimeType.trim();

  const attachmentType = body.attachmentType.trim();

  if (
    !attachmentId ||
    !originalName ||
    originalName.length > MAX_FILE_NAME_LENGTH
  ) {
    return {
      ok: false,
      error: "Ungültige Dateiinformationen.",
    };
  }

  if (!isAdminAttachmentMimeType(mimeType)) {
    return {
      ok: false,
      error: "Nicht unterstützter Dateityp.",
    };
  }

  const typeConfig = ADMIN_ATTACHMENT_TYPES[mimeType];

  if (attachmentType !== typeConfig.attachmentType) {
    return {
      ok: false,
      error: "Der Dateityp stimmt nicht überein.",
    };
  }

  const expectedStoragePath = `${orderId}/${attachmentId}.${typeConfig.extension}`;

  if (storagePath !== expectedStoragePath) {
    return {
      ok: false,
      error: "Ungültiger Speicherpfad.",
    };
  }

  if (
    !Number.isInteger(body.sizeBytes) ||
    body.sizeBytes <= 0 ||
    body.sizeBytes > getMaxSize(typeConfig.attachmentType)
  ) {
    return {
      ok: false,
      error: "Ungültige Dateigröße.",
    };
  }

  return {
    ok: true,
    data: {
      attachmentId,
      storagePath,
      originalName,
      mimeType,
      sizeBytes: body.sizeBytes,
      attachmentType: typeConfig.attachmentType,
    },
  };
}

function isAdminAttachmentMimeType(
  value: string,
): value is AdminAttachmentMimeType {
  return Object.prototype.hasOwnProperty.call(ADMIN_ATTACHMENT_TYPES, value);
}

function getMaxSize(attachmentType: AdminAttachmentType) {
  return attachmentType === "photo"
    ? MAX_ADMIN_PHOTO_SIZE
    : MAX_ADMIN_DOCUMENT_SIZE;
}
