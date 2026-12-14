import {
  MAX_DOCUMENTS, MAX_DOCUMENT_SIZE, MAX_PHOTOS, MAX_PHOTO_SIZE,
  MAX_SESSION_FILES, MAX_SESSION_FILE_BYTES,
} from "@/lib/anfrage/constants";

type SelectedFile = Pick<File, "name" | "size" | "type" | "lastModified">;
function fileKey(file: SelectedFile) {
  return JSON.stringify([file.name, file.size, file.type, file.lastModified]);
}

export function mergeSelectedFiles<T extends SelectedFile>(current: T[], selected: T[]): T[] {
  const result = [...current];
  const seen = new Set(current.map(fileKey));
  for (const file of selected) {
    const key = fileKey(file);
    if (!seen.has(key)) {
      result.push(file);
      seen.add(key);
    }
  }
  return result;
}

export function validateSelectedFiles(photos: SelectedFile[], documents: SelectedFile[]): string | null {
  if (photos.length > MAX_PHOTOS) return `Maximal ${MAX_PHOTOS} Fotos pro Anfrage sind möglich.`;
  if (documents.length > MAX_DOCUMENTS) return `Maximal ${MAX_DOCUMENTS} PDF-Dokumente pro Anfrage sind möglich.`;
  if (photos.some(file => !["image/jpeg", "image/png"].includes(file.type) || file.size <= 0 || file.size > MAX_PHOTO_SIZE)) {
    return "Bitte laden Sie nur JPG- oder PNG-Bilder mit maximal 10 MB pro Foto hoch.";
  }
  if (documents.some(file => file.type !== "application/pdf" || file.size <= 0 || file.size > MAX_DOCUMENT_SIZE)) {
    return "Bitte laden Sie nur PDF-Dokumente mit maximal 20 MB pro Datei hoch.";
  }
  const files = [...photos, ...documents];
  if (files.length > MAX_SESSION_FILES || files.reduce((total, file) => total + file.size, 0) > MAX_SESSION_FILE_BYTES) {
    return "Fotos und Dokumente zusammen dürfen das Demo-Speicherlimit von 100 Dateien und 200 MB nicht überschreiten.";
  }
  return null;
}
