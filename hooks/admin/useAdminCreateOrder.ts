"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  validateAdminOrderForm,
  type AdminOrderFormData,
} from "@/lib/form-validation/admin-order";

export function useAdminCreateOrder(verifiedEmail: string) {
  const router = useRouter();
  const requestId = useRef<string | null>(null);

  const [customerName, setCustomerName] =
    useState("");
  const [customerEmail, setCustomerEmail] =
    useState(verifiedEmail);
  const [customerPhone, setCustomerPhone] =
    useState("");
  const [customerPlz, setCustomerPlz] =
    useState("");
  const [
    customerLocation,
    setCustomerLocation,
  ] = useState("");

  const [subject, setSubject] = useState("");
  const [description, setDescription] =
    useState("");

  const [source, setSource] =
    useState("phone");

  const [min, setMin] = useState("");
  const [max, setMax] = useState("");

  const [adminNotes, setAdminNotes] =
    useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<
    string | null
  >(null);

  async function submit() {
    if (saving) {
      return;
    }

    setError(null);

    const formData: AdminOrderFormData = {
      status: "in_progress",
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
    };

    const errors =
      validateAdminOrderForm(formData);

    const firstError = Object.values(
      errors
    )[0];

    if (firstError) {
      setError(firstError);
      return;
    }

    setSaving(true);
    if (!requestId.current) requestId.current = crypto.randomUUID();

    try {
      const response = await fetch(
        "/api/admin/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            idempotencyKey: requestId.current,
            customerName,
            customerEmail,
            customerPhone,
            customerPlz,
            customerLocation,
            subject,
            description,
            source,
            manualEstimateMin: min,
            manualEstimateMax: max,
            adminNotes,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error ??
            "Der Auftrag konnte nicht erstellt werden."
        );
        return;
      }

      router.push(
        `/admin/orders/${data.order.id}`
      );
    } catch (error) {
      console.error(
        "Admin order creation failed:",
        error
      );

      setError(
        "Der Auftrag konnte nicht erstellt werden."
      );
    } finally {
      setSaving(false);
    }
  }

  return {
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

    source,
    setSource,

    min,
    setMin,
    max,
    setMax,

    adminNotes,
    setAdminNotes,

    saving,
    error,
    submit,
  };
}
