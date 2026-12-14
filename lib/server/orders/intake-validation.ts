import {
  DOCUMENT_MIME_TYPES,
  MAX_DOCUMENTS_PER_ORDER,
  MAX_DOCUMENT_SIZE,
  MAX_PHOTOS_PER_ORDER,
  MAX_PHOTO_SIZE,
  MAX_TOTAL_DOCUMENT_SIZE,
  MAX_TOTAL_PHOTO_SIZE,
  PHOTO_MIME_TYPES,
} from "@/lib/server/orders/constants";

import type { AttachmentType, IncomingFile } from "@/lib/server/orders/types";

import {
  validateOrderForm,
  type OrderFormData,
} from "@/lib/form-validation/order";

export function getString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function isValidUUID(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export function isAttachmentType(value: unknown): value is AttachmentType {
  return value === "photo" || value === "document";
}

export function getExtension(mimeType: string): "jpg" | "png" | "pdf" {
  if (mimeType === "image/png") {
    return "png";
  }

  if (mimeType === "application/pdf") {
    return "pdf";
  }

  return "jpg";
}

export function validateCustomerOrder(data: OrderFormData):
  | {
      ok: true;
    }
  | {
      ok: false;
      error: string;
    } {
  const errors = validateOrderForm(data);

  const firstError = Object.values(errors).find((error) => Boolean(error));

  if (firstError) {
    return {
      ok: false,
      error: firstError,
    };
  }

  return {
    ok: true,
  };
}

export function validateFiles(value: unknown):
  | {
      ok: true;
      files: IncomingFile[];
    }
  | {
      ok: false;
      error: string;
    } {
  if (!Array.isArray(value)) {
    return {
      ok: false,
      error: "Ungültige Dateiliste.",
    };
  }

  const files: IncomingFile[] = [];

  let photoCount = 0;
  let documentCount = 0;

  let totalPhotoSize = 0;
  let totalDocumentSize = 0;

  for (const item of value) {
    if (
      typeof item !== "object" ||
      item === null ||
      !("name" in item) ||
      !("type" in item) ||
      !("size" in item) ||
      !("attachmentType" in item)
    ) {
      return {
        ok: false,
        error: "Ungültige Dateiinformationen.",
      };
    }

    const name = getString(item.name);

    const type = getString(item.type).toLowerCase();

    const size = item.size;

    const attachmentType = item.attachmentType;

    if (!name || name.length > 255) {
      return {
        ok: false,
        error: "Ein Dateiname ist ungültig.",
      };
    }

    if (!isAttachmentType(attachmentType)) {
      return {
        ok: false,
        error: "Ein Dateityp ist ungültig.",
      };
    }

    if (typeof size !== "number" || !Number.isInteger(size) || size <= 0) {
      return {
        ok: false,
        error: `Ungültige Dateigröße für "${name}".`,
      };
    }

    if (attachmentType === "photo") {
      if (!PHOTO_MIME_TYPES.has(type)) {
        return {
          ok: false,
          error: "Als Fotos sind nur JPG- und PNG-Bilder erlaubt.",
        };
      }

      if (size > MAX_PHOTO_SIZE) {
        return {
          ok: false,
          error: `"${name}" ist größer als 10 MB.`,
        };
      }

      photoCount += 1;
      totalPhotoSize += size;
    }

    if (attachmentType === "document") {
      if (!DOCUMENT_MIME_TYPES.has(type)) {
        return {
          ok: false,
          error: "Als Dokumente sind nur PDF-Dateien erlaubt.",
        };
      }

      if (size > MAX_DOCUMENT_SIZE) {
        return {
          ok: false,
          error: `"${name}" ist größer als 20 MB.`,
        };
      }

      documentCount += 1;
      totalDocumentSize += size;
    }

    files.push({
      name,
      type,
      size,
      attachmentType,
    });
  }

  if (photoCount > MAX_PHOTOS_PER_ORDER) {
    return {
      ok: false,
      error: `Maximal ${MAX_PHOTOS_PER_ORDER} Fotos pro Anfrage sind möglich.`,
    };
  }

  if (documentCount > MAX_DOCUMENTS_PER_ORDER) {
    return {
      ok: false,
      error: `Maximal ${MAX_DOCUMENTS_PER_ORDER} PDF-Dokumente pro Anfrage sind möglich.`,
    };
  }

  if (totalPhotoSize > MAX_TOTAL_PHOTO_SIZE) {
    return {
      ok: false,
      error: "Die Gesamtgröße der Fotos ist für eine einzelne Anfrage zu groß.",
    };
  }

  if (totalDocumentSize > MAX_TOTAL_DOCUMENT_SIZE) {
    return {
      ok: false,
      error: "Die Gesamtgröße der Dokumente darf 200 MB nicht überschreiten.",
    };
  }

  return {
    ok: true,
    files,
  };
}
