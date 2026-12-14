"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";
import Link from "next/link";

import ContactFields from "@/components/anfrage/ContactFields";
import DocumentUpload from "@/components/anfrage/DocumentUpload";
import PhotoUpload from "@/components/anfrage/PhotoUpload";
import ProjectFields from "@/components/anfrage/ProjectFields";
import RecoveryNotice from "@/components/anfrage/RecoveryNotice";
import SubmitProgress from "@/components/anfrage/SubmitProgress";

import { useAnfrageDraft } from "@/hooks/anfrage/useAnfrageDraft";
import { useAnfrageFiles } from "@/hooks/anfrage/useAnfrageFiles";

import { submitOrder } from "@/lib/anfrage/submit-order";
import { MAX_SESSION_FILES, MAX_SESSION_FILE_BYTES } from "@/lib/anfrage/constants";
import { validateSelectedFiles } from "@/lib/anfrage/file-selection";

import {
  validateOrderForm,
  type OrderFieldErrors,
} from "@/lib/form-validation/order";

export default function AnfrageForm({
  verifiedEmail,
  sessionId,
}: {
  verifiedEmail: string;
  sessionId: string;
}) {
  const router = useRouter();

  const {
    draft,
    draftLoaded,
    hadFilesBeforeReload,
    updateDraft: updateDraftValue,
    getIdempotencyKey,
    clearCompletedDraft,
    resetDraft,
    setHadFilesBeforeReload,
  } = useAnfrageDraft(sessionId, verifiedEmail);

  const [error, setError] = useState("");

  const {
    photos,
    documents,
    handlePhotos,
    handleDocuments,
    removePhoto,
    removeDocument,
    clearFiles,
  } = useAnfrageFiles({
    setHadFilesBeforeReload,
    setError,
  });

  const [fieldErrors, setFieldErrors] = useState<OrderFieldErrors>({});

  const [recoveryConflict, setRecoveryConflict] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [uploadProgress, setUploadProgress] = useState(0);

  const [uploadStatus, setUploadStatus] = useState("");

  function updateDraft(field: keyof typeof draft, value: string) {
    updateDraftValue(field, value);

    setFieldErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  }

  function startNewRequest() {
    if (isSubmitting) {
      return;
    }

    resetDraft();
    clearFiles();

    setFieldErrors({});
    setError("");
    setRecoveryConflict(false);

    setUploadProgress(0);
    setUploadStatus("");
  }

  async function submit() {
    if (isSubmitting) {
      return;
    }

    setError("");
    setRecoveryConflict(false);

    const validationErrors = validateOrderForm(draft);

    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const fileError = validateSelectedFiles(photos, documents);
    if (fileError) {
      setError(fileError);
      return;
    }

    setUploadProgress(0);

    setUploadStatus("Anfrage wird vorbereitet...");

    setIsSubmitting(true);

    try {
      const result = await submitOrder({
        draft,
        photos,
        documents,

        idempotencyKey: getIdempotencyKey(),

        onProgress: setUploadProgress,

        onStatus: setUploadStatus,
      });

      if (result.status === "recovery-conflict") {
        setRecoveryConflict(true);
        setUploadStatus("");
        return;
      }

      clearCompletedDraft();

      router.push("/danke");
    } catch (error) {
      console.error("Order submission failed:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Die Anfrage konnte nicht gesendet werden.",
      );

      setUploadStatus("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10"
    >
      {hadFilesBeforeReload &&
        photos.length === 0 &&
        documents.length === 0 && (
          <RecoveryNotice onStartNewRequest={startNewRequest} />
        )}

      <ContactFields
        verifiedEmail={verifiedEmail}
        draft={draft}
        errors={fieldErrors}
        onChange={updateDraft}
      />

      <div className="my-10 border-t border-slate-200" />

      <ProjectFields
        draft={draft}
        errors={fieldErrors}
        onChange={updateDraft}
      />

      <div className="my-10 border-t border-slate-200" />

      <p className="mb-5 text-sm leading-6 text-slate-600">
        Demo-Speicherlimit: insgesamt {MAX_SESSION_FILES} Dateien und {MAX_SESSION_FILE_BYTES / 1024 / 1024} MB für die gesamte Demo-Sitzung, einschließlich bereits gespeicherter Dateien.
      </p>

      <PhotoUpload
        photos={photos}
        isSubmitting={isSubmitting}
        onChange={handlePhotos}
        onRemove={removePhoto}
      />

      <DocumentUpload
        documents={documents}
        isSubmitting={isSubmitting}
        onChange={handleDocuments}
        onRemove={removeDocument}
      />

      <div className="my-10 border-t border-slate-200" />

      <label className="flex items-start gap-3">
        <input
          name="privacy"
          type="checkbox"
          required
          disabled={isSubmitting}
          className="mt-1 h-4 w-4"
        />

        <span className="text-sm leading-6 text-slate-600">
          Ich habe die{" "}
          <Link
            href="/datenschutz"
            className="font-medium text-slate-900 underline"
          >
            Datenschutzerklärung
          </Link>{" "}
          gelesen und stimme der Verarbeitung meiner Angaben zur Bearbeitung
          meiner Anfrage zu. *
        </span>
      </label>

      {recoveryConflict && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <p className="font-semibold text-amber-950">
            Die ausgewählten Dateien passen nicht zur begonnenen Anfrage.
          </p>

          <p className="mt-2 text-sm leading-6 text-amber-900">
            Sie können die ursprünglich verwendeten Fotos und Dokumente erneut
            auswählen oder eine neue Anfrage starten.
          </p>

          <button
            type="button"
            onClick={startNewRequest}
            className="mt-4 rounded-lg bg-amber-950 px-4 cursor-pointer py-2.5 text-sm font-semibold text-white transition hover:bg-amber-900"
          >
            Neue Anfrage starten
          </button>
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">{error}</p>
        </div>
      )}

      {isSubmitting && uploadStatus && (
        <SubmitProgress status={uploadStatus} progress={uploadProgress} />
      )}

      <p className="mt-8 text-sm leading-6 text-slate-600">
        Nach dem Absenden wird automatisch eine unverbindliche KI-Einschätzung versucht, sofern die Demo-Limits dies erlauben.
      </p>
      <button
        type="submit"
        disabled={isSubmitting || !draftLoaded}
        className="mt-8 cursor-pointer w-full rounded-lg bg-slate-900 px-6 py-4 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {isSubmitting ? "Bitte warten..." : "Anfrage unverbindlich senden"}
      </button>

      <p className="mt-4 text-center text-xs leading-5 text-slate-500">
        Die Ersteinschätzung ist unverbindlich und stellt kein verbindliches
        Angebot dar.
      </p>
    </form>
  );
}
