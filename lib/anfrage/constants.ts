import type { AnfrageDraft } from "@/lib/anfrage/types";

export const EMPTY_DRAFT: AnfrageDraft = {
  name: "",
  phone: "",
  email: "",
  plz: "",
  location: "",
  description: "",
};

export const DRAFT_STORAGE_KEY = "handwerker-anfrage-draft";

export const IDEMPOTENCY_STORAGE_KEY = "handwerker-anfrage-idempotency-key";

export const HAD_FILES_STORAGE_KEY = "handwerker-anfrage-had-files";

export const MAX_PHOTO_SIZE = 10 * 1024 * 1024;

export const MAX_DOCUMENT_SIZE = 20 * 1024 * 1024;

export const MAX_PHOTOS = 100;

export const MAX_DOCUMENTS = 10;

export const MAX_TOTAL_PHOTO_SIZE = 500 * 1024 * 1024;

export const MAX_TOTAL_DOCUMENT_SIZE = 200 * 1024 * 1024;

export const MAX_SESSION_FILES = 100;
export const MAX_SESSION_FILE_BYTES = 200 * 1024 * 1024;
export const AI_PHOTO_LIMIT = 15;
