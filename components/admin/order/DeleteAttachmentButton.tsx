"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  orderId: string;
  attachmentId: string;
  fileName: string;
  compact?: boolean;
};

export default function DeleteAttachmentButton({
  orderId,
  attachmentId,
  fileName,
  compact = false,
}: Props) {
  const router = useRouter();

  const [isDeleting, setIsDeleting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (isDeleting) {
      return;
    }

    const confirmed = window.confirm(
      `Möchten Sie "${fileName}" wirklich löschen?`,
    );

    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/admin/orders/${orderId}/attachments/${attachmentId}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.error ?? "Die Datei konnte nicht gelöscht werden.",
        );
      }

      router.refresh();
    } catch (deleteError) {
      console.error("Attachment deletion failed:", deleteError);

      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Die Datei konnte nicht gelöscht werden.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className={compact ? "" : "space-y-2"}>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isDeleting}
        className={
          compact
            ? "rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            : "rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        }
      >
        {isDeleting ? "Wird gelöscht..." : "Löschen"}
      </button>

      {error && (
        <p className="max-w-64 text-xs font-medium text-red-700">{error}</p>
      )}
    </div>
  );
}
