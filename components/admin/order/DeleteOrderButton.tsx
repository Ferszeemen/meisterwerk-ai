"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  orderId: string;
};

export default function DeleteOrderButton({ orderId }: Props) {
  const router = useRouter();

  const [isDeleting, setIsDeleting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (isDeleting) {
      return;
    }

    const confirmed = window.confirm(
      "Möchten Sie diesen Auftrag wirklich löschen?\n\n" +
        "Alle Fotos, Dokumente und Auftragsdaten werden dauerhaft gelöscht.\n\n" +
        "Diese Aktion kann nicht rückgängig gemacht werden.",
    );

    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "DELETE",
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.error ?? "Der Auftrag konnte nicht gelöscht werden.",
        );
      }

      router.push("/admin");
      router.refresh();
    } catch (deleteError) {
      console.error("Order deletion failed:", deleteError);

      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Der Auftrag konnte nicht gelöscht werden.",
      );

      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleDelete}
        disabled={isDeleting}
        className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isDeleting ? "Auftrag wird gelöscht..." : "Auftrag löschen"}
      </button>

      {error && <p className="text-sm font-medium text-red-700">{error}</p>}
    </div>
  );
}
