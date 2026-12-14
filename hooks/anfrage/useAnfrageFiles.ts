"use client";

import {
  type ChangeEvent,
  useState,
} from "react";

import { mergeSelectedFiles, validateSelectedFiles } from "@/lib/anfrage/file-selection";

import {
  saveHadFilesFlag,
} from "@/lib/anfrage/storage";

type UseAnfrageFilesOptions = {
  setHadFilesBeforeReload: (
    value: boolean
  ) => void;

  setError: (
    value: string
  ) => void;
};

export function useAnfrageFiles({
  setHadFilesBeforeReload,
  setError,
}: UseAnfrageFilesOptions) {
  const [photos, setPhotos] =
    useState<File[]>([]);

  const [documents, setDocuments] =
    useState<File[]>([]);

  function updateHadFilesFlag(
    nextPhotos: File[],
    nextDocuments: File[]
  ) {
    const hasFiles =
      nextPhotos.length > 0 ||
      nextDocuments.length > 0;

    setHadFilesBeforeReload(hasFiles);
    saveHadFilesFlag(hasFiles);
  }

  function handlePhotos(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!selectedFiles.length) return;

    const nextPhotos = mergeSelectedFiles(photos, selectedFiles);
    const error = validateSelectedFiles(nextPhotos, documents);
    if (error) {
      setError(error);
      return;
    }
    setError("");
    setPhotos(nextPhotos);
    updateHadFilesFlag(nextPhotos, documents);
  }

  function handleDocuments(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!selectedFiles.length) return;

    const nextDocuments = mergeSelectedFiles(documents, selectedFiles);
    const error = validateSelectedFiles(photos, nextDocuments);
    if (error) {
      setError(error);
      return;
    }
    setError("");
    setDocuments(nextDocuments);
    updateHadFilesFlag(photos, nextDocuments);
  }

  function removePhoto(
    indexToRemove: number
  ) {
    const nextPhotos = photos.filter(
      (_, index) =>
        index !== indexToRemove
    );

    setPhotos(nextPhotos);

    updateHadFilesFlag(
      nextPhotos,
      documents
    );

    setError("");
  }

  function removeDocument(
    indexToRemove: number
  ) {
    const nextDocuments =
      documents.filter(
        (_, index) =>
          index !== indexToRemove
      );

    setDocuments(nextDocuments);

    updateHadFilesFlag(
      photos,
      nextDocuments
    );

    setError("");
  }

  function clearFiles() {
    setPhotos([]);
    setDocuments([]);

    setHadFilesBeforeReload(false);
    saveHadFilesFlag(false);
  }

  return {
    photos,
    documents,

    handlePhotos,
    handleDocuments,

    removePhoto,
    removeDocument,

    clearFiles,
  };
}