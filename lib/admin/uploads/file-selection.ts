import {
  MAX_DOCUMENTS,
  MAX_DOCUMENT_SIZE,
  MAX_PHOTOS,
  MAX_PHOTO_SIZE,
} from "./constants";

import type { FileType, SelectedFile } from "./types";

type ValidateFilesResult = {
  accepted: SelectedFile[];
  errors: string[];
};

type ApplySelectionLimitsResult = {
  files: SelectedFile[];
  error: string | null;
};

export function validateSelectedFiles(
  files: File[],
  type: FileType,
): ValidateFilesResult {
  const accepted: SelectedFile[] = [];
  const errors: string[] = [];

  for (const file of files) {
    if (type === "photo") {
      if (file.type !== "image/jpeg" && file.type !== "image/png") {
        errors.push(`${file.name}: Nur JPG und PNG sind erlaubt.`);

        continue;
      }

      if (file.size > MAX_PHOTO_SIZE) {
        errors.push(`${file.name}: maximal 10 MB.`);

        continue;
      }
    }

    if (type === "document") {
      if (file.type !== "application/pdf") {
        errors.push(`${file.name}: Nur PDF ist erlaubt.`);

        continue;
      }

      if (file.size > MAX_DOCUMENT_SIZE) {
        errors.push(`${file.name}: maximal 20 MB.`);

        continue;
      }
    }

    accepted.push({
      id: crypto.randomUUID(),
      file,
      type,
      status: "waiting",
      error: null,
    });
  }

  return {
    accepted,
    errors,
  };
}

export function applySelectionLimits(
  current: SelectedFile[],
  accepted: SelectedFile[],
): ApplySelectionLimitsResult {
  const currentPhotos = current.filter((item) => item.type === "photo").length;

  const currentDocuments = current.filter(
    (item) => item.type === "document",
  ).length;

  const incomingPhotos = accepted.filter((item) => item.type === "photo");

  const incomingDocuments = accepted.filter((item) => item.type === "document");

  const availablePhotoSlots = Math.max(0, MAX_PHOTOS - currentPhotos);

  const availableDocumentSlots = Math.max(0, MAX_DOCUMENTS - currentDocuments);

  const photosToAdd = incomingPhotos.slice(0, availablePhotoSlots);

  const documentsToAdd = incomingDocuments.slice(0, availableDocumentSlots);

  let error: string | null = null;

  if (incomingPhotos.length > availablePhotoSlots) {
    error = `Es können maximal ${MAX_PHOTOS} Fotos ausgewählt werden.`;
  }

  if (incomingDocuments.length > availableDocumentSlots) {
    error = `Es können maximal ${MAX_DOCUMENTS} Dokumente ausgewählt werden.`;
  }

  return {
    files: [...current, ...photosToAdd, ...documentsToAdd],
    error,
  };
}
