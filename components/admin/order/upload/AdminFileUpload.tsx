"use client";

import type { ChangeEvent, ReactNode } from "react";

import SelectedFileList from "@/components/admin/order/upload/SelectedFileList";
import UploadProgress from "@/components/admin/order/upload/UploadProgress";

import { useAdminFileUpload } from "@/hooks/admin/useAdminFileUpload";

import type { FileType } from "@/lib/admin/uploads/types";

type Props = {
  orderId: string;
};

export default function AdminFileUpload({ orderId }: Props) {
  const {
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
  } = useAdminFileUpload(orderId);

  function handleFiles(event: ChangeEvent<HTMLInputElement>, type: FileType) {
    const files = Array.from(event.target.files ?? []);

    event.target.value = "";

    addFiles(files, type);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-950">
        Dateien hinzufügen
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Fotos und PDF-Dokumente zum Auftrag hinzufügen.
      </p>

      <div className="mt-6 space-y-6">
        <FileSection
          title="Fotos"
          description="JPG / PNG · maximal 10 MB pro Datei"
        >
          <label
            className={
              isUploading
                ? "inline-flex cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-400"
                : "inline-flex cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            }
          >
            Fotos auswählen
            <input
              type="file"
              accept="image/jpeg,image/png"
              multiple
              disabled={isUploading}
              className="sr-only"
              onChange={(event) => handleFiles(event, "photo")}
            />
          </label>

          {photos.length > 0 && (
            <SelectedFileList
              files={photos}
              disabled={isUploading}
              onRemove={removeFile}
            />
          )}
        </FileSection>

        <div className="border-t border-slate-200" />

        <FileSection
          title="Dokumente"
          description="PDF · maximal 20 MB pro Datei"
        >
          <label
            className={
              isUploading
                ? "inline-flex cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-400"
                : "inline-flex cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            }
          >
            PDF auswählen
            <input
              type="file"
              accept="application/pdf"
              multiple
              disabled={isUploading}
              className="sr-only"
              onChange={(event) => handleFiles(event, "document")}
            />
          </label>

          {documents.length > 0 && (
            <SelectedFileList
              files={documents}
              disabled={isUploading}
              onRemove={removeFile}
            />
          )}
        </FileSection>
      </div>

      {isUploading && (
        <UploadProgress
          completedCount={completedCount}
          totalCount={totalCount}
          successfulCount={successfulCount}
          failedCount={failedCount}
          progress={progress}
        />
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">{error}</p>
        </div>
      )}

      {success && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-medium text-emerald-700">{success}</p>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-200 pt-6">
        <p className="text-sm text-slate-500">
          {selectedFiles.length === 0
            ? "Keine Dateien ausgewählt"
            : `${selectedFiles.length} ${
                selectedFiles.length === 1 ? "Datei" : "Dateien"
              } ausgewählt`}
        </p>

        <button
          type="button"
          disabled={selectedFiles.length === 0 || isUploading}
          onClick={uploadFiles}
          className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isUploading ? `${progress} %` : "Dateien hochladen"}
        </button>
      </div>
    </section>
  );
}

function FileSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h3 className="font-semibold text-slate-950">{title}</h3>

      <p className="mt-1 text-sm text-slate-500">{description}</p>

      <div className="mt-4 space-y-4">{children}</div>
    </div>
  );
}
