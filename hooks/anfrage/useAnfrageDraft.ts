"use client";

import { useEffect, useRef, useState } from "react";

import type { AnfrageDraft } from "@/lib/anfrage/types";

import { EMPTY_DRAFT } from "@/lib/anfrage/constants";

import {
  clearAnfrageStorage,
  hadFilesBeforeReload as loadHadFilesBeforeReload,
  loadDraft,
  loadIdempotencyKey,
  removeDraft,
  removeHadFilesFlag,
  saveDraft,
  saveIdempotencyKey,
  setAnfrageStorageSession,
} from "@/lib/anfrage/storage";

export function useAnfrageDraft(sessionId: string, verifiedEmail: string) {
  const [draft, setDraft] =
    useState<AnfrageDraft>(EMPTY_DRAFT);

  const [draftLoaded, setDraftLoaded] =
    useState(false);

  const [
    hadFilesBeforeReload,
    setHadFilesBeforeReload,
  ] = useState(false);

  const idempotencyKeyRef =
    useRef<string | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
    setAnfrageStorageSession(sessionId);
    try {
      const savedDraft = loadDraft();

      if (savedDraft) {
        setDraft({ ...savedDraft, email: verifiedEmail });
      } else {
        setDraft({ ...EMPTY_DRAFT, email: verifiedEmail });
      }

      setHadFilesBeforeReload(
        loadHadFilesBeforeReload()
      );

      let key = loadIdempotencyKey();

      if (!key) {
        key = crypto.randomUUID();
        saveIdempotencyKey(key);
      }

      idempotencyKeyRef.current = key;
    } catch (error) {
      console.error(
        "Draft restore failed:",
        error
      );

      idempotencyKeyRef.current =
        crypto.randomUUID();
    } finally {
      setDraftLoaded(true);
    }
    });
    return () => cancelAnimationFrame(frame);
  }, [sessionId, verifiedEmail]);

  useEffect(() => {
    if (!draftLoaded) {
      return;
    }

    try {
      saveDraft({ ...draft, email: verifiedEmail });
    } catch (error) {
      console.error(
        "Draft save failed:",
        error
      );
    }
  }, [draft, draftLoaded, verifiedEmail]);

  function updateDraft(
    field: keyof AnfrageDraft,
    value: string
  ) {
    setDraft((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function getIdempotencyKey() {
    if (idempotencyKeyRef.current) {
      return idempotencyKeyRef.current;
    }

    const key = crypto.randomUUID();

    idempotencyKeyRef.current = key;
    saveIdempotencyKey(key);

    return key;
  }

  function clearCompletedDraft() {
    clearAnfrageStorage();
    idempotencyKeyRef.current = null;
  }

  function resetDraft() {
    const newKey = crypto.randomUUID();

    removeDraft();
    removeHadFilesFlag();
    saveIdempotencyKey(newKey);

    idempotencyKeyRef.current = newKey;

    setDraft({ ...EMPTY_DRAFT, email: verifiedEmail });
    setHadFilesBeforeReload(false);
  }

  return {
    draft,
    draftLoaded,
    hadFilesBeforeReload,

    updateDraft,
    getIdempotencyKey,
    clearCompletedDraft,
    resetDraft,
    setHadFilesBeforeReload,
  };
}
