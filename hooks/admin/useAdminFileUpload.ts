"use client";

import {
  useMemo,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import {
  applySelectionLimits,
  validateSelectedFiles,
} from "@/lib/admin/uploads/file-selection";

import {
  uploadAdminBatch,
} from "@/lib/admin/uploads/upload-batch";

import type {
  FileType,
  SelectedFile,
} from "@/lib/admin/uploads/types";

export function useAdminFileUpload(
  orderId: string
) {
  const router = useRouter();

  const [
    selectedFiles,
    setSelectedFiles,
  ] = useState<SelectedFile[]>([]);

  const [
    isUploading,
    setIsUploading,
  ] = useState(false);

  const [
    completedCount,
    setCompletedCount,
  ] = useState(0);

  const [
    successfulCount,
    setSuccessfulCount,
  ] = useState(0);

  const [
    failedCount,
    setFailedCount,
  ] = useState(0);

  const [error, setError] =
    useState<string | null>(null);

  const [success, setSuccess] =
    useState<string | null>(null);

  const photos = useMemo(
    () =>
      selectedFiles.filter(
        (file) =>
          file.type === "photo"
      ),
    [selectedFiles]
  );

  const documents = useMemo(
    () =>
      selectedFiles.filter(
        (file) =>
          file.type ===
          "document"
      ),
    [selectedFiles]
  );

  const totalCount =
    selectedFiles.length;

  const progress =
    totalCount === 0
      ? 0
      : Math.round(
          (completedCount /
            totalCount) *
            100
        );

  function addFiles(
    files: File[],
    type: FileType
  ) {
    if (
      files.length === 0 ||
      isUploading
    ) {
      return;
    }

    setError(null);
    setSuccess(null);

    const {
      accepted,
      errors: validationErrors,
    } = validateSelectedFiles(
      files,
      type
    );

    if (
      validationErrors.length > 0
    ) {
      setError(
        validationErrors.join(" ")
      );
    }

    if (accepted.length === 0) {
      return;
    }

    setSelectedFiles((current) => {
      const result =
        applySelectionLimits(
          current,
          accepted
        );

      if (result.error) {
        setError(result.error);
      }

      return result.files;
    });
  }

  function removeFile(id: string) {
    if (isUploading) {
      return;
    }

    setSelectedFiles((current) =>
      current.filter(
        (file) =>
          file.id !== id
      )
    );

    setError(null);
    setSuccess(null);
  }

  function updateFile(
    id: string,
    update: Partial<
      Pick<
        SelectedFile,
        "status" | "error"
      >
    >
  ) {
    setSelectedFiles((current) =>
      current.map((file) =>
        file.id === id
          ? {
              ...file,
              ...update,
            }
          : file
      )
    );
  }

  async function uploadFiles() {
    if (
      selectedFiles.length === 0 ||
      isUploading
    ) {
      return;
    }

    const filesToUpload: SelectedFile[] =
      selectedFiles.map(
        (file) => ({
          ...file,
          status: "waiting",
          error: null,
        })
      );

    setSelectedFiles(
      filesToUpload
    );

    setIsUploading(true);

    setCompletedCount(0);
    setSuccessfulCount(0);
    setFailedCount(0);

    setError(null);
    setSuccess(null);

    try {
      const result =
        await uploadAdminBatch({
          orderId,
          files: filesToUpload,

          callbacks: {
            onFileUploading(file) {
              updateFile(
                file.id,
                {
                  status:
                    "uploading",

                  error: null,
                }
              );
            },

            onFileSuccess(
              file,
              count
            ) {
              setSuccessfulCount(
                count
              );

              updateFile(
                file.id,
                {
                  status:
                    "success",

                  error: null,
                }
              );
            },

            onFileError(
              file,
              message,
              count
            ) {
              setFailedCount(
                count
              );

              updateFile(
                file.id,
                {
                  status: "error",
                  error: message,
                }
              );
            },

            onFileCompleted(
              count
            ) {
              setCompletedCount(
                count
              );
            },
          },
        });









      if (result.recountError) {
        setError(
          result.recountError
        );
      }

      if (
        result.failedCount === 0
      ) {
        setSuccess(
          result.successfulCount === 1
            ? "1 Datei wurde erfolgreich hochgeladen."
            : `${result.successfulCount} Dateien wurden erfolgreich hochgeladen.`
        );

        setSelectedFiles([]);
      } else if (
        result.successfulCount > 0
      ) {
        setError(
          `${result.successfulCount} von ${filesToUpload.length} Dateien wurden erfolgreich hochgeladen. ${result.failedCount} fehlgeschlagen.`
        );

        setSelectedFiles(
          filesToUpload
            .filter((file) =>
              result.failedIds.has(
                file.id
              )
            )
            .map((file) => ({
              ...file,

              status:
                "error" as const,

              error:
                "Upload fehlgeschlagen. Bitte erneut versuchen.",
            }))
        );
      } else {
        setError(
          "Keine Datei konnte hochgeladen werden."
        );

        setSelectedFiles(
          filesToUpload.map(
            (file) => ({
              ...file,

              status:
                "error" as const,

              error:
                "Upload fehlgeschlagen. Bitte erneut versuchen.",
            })
          )
        );
      }

      router.refresh();
    } finally {
      setIsUploading(false);
    }
  }

  return {
    selectedFiles,

    photos,
    documents,

    isUploading,

    completedCount,
    successfulCount,
    failedCount,

    totalCount,
    progress,

    error,
    success,

    addFiles,
    removeFile,
    uploadFiles,
  };
}