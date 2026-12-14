"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { validateAdminOrderForm } from "@/lib/form-validation/admin-order";

export type AdminOrderEditorInitialData = {
  orderId: string;

  initialStatus: string;
  initialManualEstimateMin: number | null;
  initialManualEstimateMax: number | null;

  initialCustomerName: string;
  initialCustomerEmail: string;
  initialCustomerPhone: string;
  initialCustomerPlz: string;
  initialCustomerLocation: string | null;

  initialSubject: string | null;
  initialDescription: string;

  initialAdminNotes: string | null;
};

export function useAdminOrderEditor({
  orderId,

  initialStatus,
  initialManualEstimateMin,
  initialManualEstimateMax,

  initialCustomerName,
  initialCustomerEmail,
  initialCustomerPhone,
  initialCustomerPlz,
  initialCustomerLocation,

  initialSubject,
  initialDescription,

  initialAdminNotes,
}: AdminOrderEditorInitialData) {
  const router = useRouter();

  const [status, setStatus] =
    useState(initialStatus);

  const [min, setMin] = useState(
    initialManualEstimateMin?.toString() ?? ""
  );

  const [max, setMax] = useState(
    initialManualEstimateMax?.toString() ?? ""
  );

  const [customerName, setCustomerName] =
    useState(initialCustomerName);

  const [customerEmail, setCustomerEmail] =
    useState(initialCustomerEmail);

  const [customerPhone, setCustomerPhone] =
    useState(initialCustomerPhone);

  const [customerPlz, setCustomerPlz] =
    useState(initialCustomerPlz);

  const [
    customerLocation,
    setCustomerLocation,
  ] = useState(
    initialCustomerLocation ?? ""
  );

  const [subject, setSubject] = useState(
    initialSubject ?? ""
  );

  const [description, setDescription] =
    useState(initialDescription);

  const [adminNotes, setAdminNotes] =
    useState(initialAdminNotes ?? "");

  const [editingCustomer, setEditingCustomer] =
    useState(false);

  const [editingProject, setEditingProject] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify([
    initialStatus, initialManualEstimateMin?.toString() ?? "", initialManualEstimateMax?.toString() ?? "",
    initialCustomerName, initialCustomerEmail, initialCustomerPhone, initialCustomerPlz,
    initialCustomerLocation ?? "", initialSubject ?? "", initialDescription, initialAdminNotes ?? "",
  ]));
  const snapshot = JSON.stringify([status, min, max, customerName, customerEmail, customerPhone, customerPlz, customerLocation, subject, description, adminNotes]);
  const hasUnsavedChanges = snapshot !== savedSnapshot;

  async function saveOrder(
    successMessage: string
  ) {
    if (saving) {
      return false;
    }

    setError("");
    setSuccess("");

    const validationErrors =
      validateAdminOrderForm({
        status,

        manualEstimateMin: min,
        manualEstimateMax: max,

        customerName,
        customerEmail,
        customerPhone,
        customerPlz,
        customerLocation,

        subject,
        description,

        adminNotes,
      });

    const firstValidationError =
      Object.values(validationErrors)[0];

    if (firstValidationError) {
      setError(firstValidationError);
      return false;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `/api/admin/orders/${orderId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,

            manualEstimateMin: min,
            manualEstimateMax: max,

            customerName,
            customerEmail,
            customerPhone,
            customerPlz,
            customerLocation,

            subject,
            description,

            adminNotes,
          }),
        }
      );

      const contentType =
        response.headers.get("content-type") ?? "";

      if (
        !contentType.includes(
          "application/json"
        )
      ) {
        const text = await response.text();

        console.error(
          "API returned non-JSON response:",
          response.status,
          text.slice(0, 500)
        );

        throw new Error(
          "Der Server hat eine ungültige Antwort zurückgegeben."
        );
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ||
            "Der Auftrag konnte nicht gespeichert werden."
        );
      }

      setSavedSnapshot(snapshot);
      setSuccess(successMessage);
      router.refresh();

      return true;
    } catch (error) {
      console.error(
        "Admin order update failed:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Der Auftrag konnte nicht gespeichert werden."
      );

      return false;
    } finally {
      setSaving(false);
    }
  }

  async function saveOrderDetails() {
    return saveOrder(
      "Änderungen wurden gespeichert."
    );
  }

  async function saveCustomer() {
    const saved = await saveOrder(
      "Kundendaten wurden gespeichert."
    );

    if (saved) {
      setEditingCustomer(false);
    }
  }

  async function saveProject() {
    const saved = await saveOrder(
      "Projektdaten wurden gespeichert."
    );

    if (saved) {
      setEditingProject(false);
    }
  }

  async function saveNotes() {
    await saveOrder(
      "Notizen wurden gespeichert."
    );
  }

  function cancelCustomerEditing() {
    setCustomerName(initialCustomerName);
    setCustomerEmail(initialCustomerEmail);
    setCustomerPhone(initialCustomerPhone);
    setCustomerPlz(initialCustomerPlz);
    setCustomerLocation(
      initialCustomerLocation ?? ""
    );

    setEditingCustomer(false);
    setError("");
  }

  function cancelProjectEditing() {
    setSubject(initialSubject ?? "");
    setDescription(initialDescription);

    setEditingProject(false);
    setError("");
  }

  return {
    status,
    setStatus,
    min,
    setMin,
    max,
    setMax,

    customerName,
    setCustomerName,
    customerEmail,
    setCustomerEmail,
    customerPhone,
    setCustomerPhone,
    customerPlz,
    setCustomerPlz,
    customerLocation,
    setCustomerLocation,

    subject,
    setSubject,
    description,
    setDescription,

    adminNotes,
    setAdminNotes,

    editingCustomer,
    setEditingCustomer,
    editingProject,
    setEditingProject,

    error,
    setError,
    success,
    hasUnsavedChanges,
    saving,

    saveOrderDetails,
    saveCustomer,
    saveProject,
    saveNotes,

    cancelCustomerEditing,
    cancelProjectEditing,
  };
}