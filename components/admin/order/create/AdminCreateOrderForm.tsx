"use client";

import CreateCustomerFields from "./CreateCustomerFields";
import CreateEstimateFields from "./CreateEstimateFields";
import CreateNotesField from "./CreateNotesField";
import CreateProjectFields from "./CreateProjectFields";
import CreateSourceField from "./CreateSourceField";

import { useAdminCreateOrder } from "@/hooks/admin/useAdminCreateOrder";

export default function AdminCreateOrderForm({
  verifiedEmail,
}: {
  verifiedEmail: string;
}) {
  const form = useAdminCreateOrder(verifiedEmail);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.submit();
      }}
      className="space-y-8"
    >
      {form.error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">{form.error}</p>
        </div>
      )}

      <CreateCustomerFields
        verifiedEmail={verifiedEmail}
        customerName={form.customerName}
        customerEmail={form.customerEmail}
        customerPhone={form.customerPhone}
        customerPlz={form.customerPlz}
        customerLocation={form.customerLocation}
        disabled={form.saving}
        onCustomerNameChange={form.setCustomerName}
        onCustomerEmailChange={form.setCustomerEmail}
        onCustomerPhoneChange={form.setCustomerPhone}
        onCustomerPlzChange={form.setCustomerPlz}
        onCustomerLocationChange={form.setCustomerLocation}
      />

      <CreateProjectFields
        subject={form.subject}
        description={form.description}
        disabled={form.saving}
        onSubjectChange={form.setSubject}
        onDescriptionChange={form.setDescription}
      />

      <CreateSourceField
        source={form.source}
        disabled={form.saving}
        onSourceChange={form.setSource}
      />

      <CreateEstimateFields
        min={form.min}
        max={form.max}
        disabled={form.saving}
        onMinChange={form.setMin}
        onMaxChange={form.setMax}
      />

      <CreateNotesField
        adminNotes={form.adminNotes}
        disabled={form.saving}
        onAdminNotesChange={form.setAdminNotes}
      />

      <button
        type="submit"
        disabled={form.saving}
        className="w-full cursor-pointer rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {form.saving ? "Auftrag wird erstellt..." : "Auftrag erstellen"}
      </button>
    </form>
  );
}
