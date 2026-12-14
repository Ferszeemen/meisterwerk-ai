import type { AnfrageDraft } from "@/lib/anfrage/types";

import {
  DRAFT_STORAGE_KEY,
  HAD_FILES_STORAGE_KEY,
  IDEMPOTENCY_STORAGE_KEY,
} from "@/lib/anfrage/constants";

let sessionNamespace = "";
export function setAnfrageStorageSession(sessionId: string) {
  sessionNamespace = sessionId;
}
function scoped(key: string) {
  return `demo:${sessionNamespace}:${key}`;
}

export function loadDraft(): AnfrageDraft | null {
  const savedDraft = localStorage.getItem(scoped(DRAFT_STORAGE_KEY));

  if (!savedDraft) {
    return null;
  }

  const parsed = JSON.parse(savedDraft) as Partial<AnfrageDraft>;

  return {
    name: typeof parsed.name === "string" ? parsed.name : "",

    phone: typeof parsed.phone === "string" ? parsed.phone : "",

    email: typeof parsed.email === "string" ? parsed.email : "",

    plz: typeof parsed.plz === "string" ? parsed.plz : "",

    location: typeof parsed.location === "string" ? parsed.location : "",

    description:
      typeof parsed.description === "string" ? parsed.description : "",
  };
}

export function saveDraft(draft: AnfrageDraft) {
  localStorage.setItem(scoped(DRAFT_STORAGE_KEY), JSON.stringify(draft));
}

export function removeDraft() {
  localStorage.removeItem(scoped(DRAFT_STORAGE_KEY));
}

export function loadIdempotencyKey() {
  return localStorage.getItem(scoped(IDEMPOTENCY_STORAGE_KEY));
}

export function saveIdempotencyKey(key: string) {
  localStorage.setItem(scoped(IDEMPOTENCY_STORAGE_KEY), key);
}

export function removeIdempotencyKey() {
  localStorage.removeItem(scoped(IDEMPOTENCY_STORAGE_KEY));
}

export function hadFilesBeforeReload() {
  return localStorage.getItem(scoped(HAD_FILES_STORAGE_KEY)) === "1";
}

export function saveHadFilesFlag(hasFiles: boolean) {
  if (hasFiles) {
    localStorage.setItem(scoped(HAD_FILES_STORAGE_KEY), "1");

    return;
  }

  localStorage.removeItem(scoped(HAD_FILES_STORAGE_KEY));
}

export function removeHadFilesFlag() {
  localStorage.removeItem(scoped(HAD_FILES_STORAGE_KEY));
}

export function clearAnfrageStorage() {
  removeDraft();
  removeIdempotencyKey();
  removeHadFilesFlag();
}
