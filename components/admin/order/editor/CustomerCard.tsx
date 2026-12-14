"use client";

import { useState } from "react";

import ContactRow from "./ContactRow";
import TextField from "./TextField";

type CustomerCardProps = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerPlz: string;
  customerLocation: string;

  editing: boolean;
  saving: boolean;

  onCustomerNameChange: (value: string) => void;
  onCustomerEmailChange: (value: string) => void;
  onCustomerPhoneChange: (value: string) => void;
  onCustomerPlzChange: (value: string) => void;
  onCustomerLocationChange: (value: string) => void;

  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  onCopyError: (message: string) => void;
};

export default function CustomerCard({
  customerName,
  customerEmail,
  customerPhone,
  customerPlz,
  customerLocation,

  editing,
  saving,

  onCustomerNameChange,
  onCustomerEmailChange,
  onCustomerPhoneChange,
  onCustomerPlzChange,
  onCustomerLocationChange,

  onEdit,
  onCancel,
  onSave,
  onCopyError,
}: CustomerCardProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const fullLocation = [customerPlz, customerLocation]
    .filter(Boolean)
    .join(" ");

  const mapsUrl = fullLocation
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        fullLocation,
      )}`
    : null;

  async function copyValue(label: string, value: string) {
    if (!value) {
      return;
    }

    try {
      await navigator.clipboard.writeText(value);

      setCopied(label);

      window.setTimeout(() => {
        setCopied((current) => (current === label ? null : current));
      }, 1500);
    } catch (error) {
      console.error("Clipboard copy failed:", error);

      onCopyError("Der Wert konnte nicht kopiert werden.");
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-950">
          Kunde
        </h2>

        {!editing && (
          <button
            type="button"
            disabled={saving}
            onClick={onEdit}
            className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Bearbeiten
          </button>
        )}
      </div>

      {editing ? (
        <div className="mt-6 space-y-5">
          <TextField
            id="customer-name"
            label="Name"
            value={customerName}
            disabled={saving}
            onChange={onCustomerNameChange}
          />

          <TextField
            id="customer-email"
            label="E-Mail"
            type="email"
            value={customerEmail}
            disabled
            onChange={onCustomerEmailChange}
          />

          <TextField
            id="customer-phone"
            label="Telefon"
            type="tel"
            value={customerPhone}
            disabled={saving}
            onChange={onCustomerPhoneChange}
          />

          <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
            <TextField
              id="customer-plz"
              label="PLZ"
              value={customerPlz}
              disabled={saving}
              onChange={onCustomerPlzChange}
            />

            <TextField
              id="customer-location"
              label="Ort / Standort"
              value={customerLocation}
              disabled={saving}
              onChange={onCustomerLocationChange}
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={onCancel}
              className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Abbrechen
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={onSave}
              className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {saving ? "Wird gespeichert..." : "Speichern"}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <ContactRow
            label="Name"
            value={customerName}
            copied={copied === "customer-name"}
            onCopy={() => copyValue("customer-name", customerName)}
          />

          <ContactRow
            label="E-Mail"
            value={customerEmail}
            href={customerEmail ? `mailto:${customerEmail}` : undefined}
            copied={copied === "customer-email"}
            onCopy={() => copyValue("customer-email", customerEmail)}
          />

          <ContactRow
            label="Telefon"
            value={customerPhone}
            href={customerPhone ? `tel:${customerPhone}` : undefined}
            copied={copied === "customer-phone"}
            onCopy={() => copyValue("customer-phone", customerPhone)}
          />

          <ContactRow
            label="Standort"
            value={fullLocation}
            href={mapsUrl ?? undefined}
            external={Boolean(mapsUrl)}
            copied={copied === "customer-location"}
            onCopy={() => copyValue("customer-location", fullLocation)}
          />
        </div>
      )}
    </section>
  );
}
