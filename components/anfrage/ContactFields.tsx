import Field from "@/components/anfrage/Field";

import type { AnfrageDraft } from "@/lib/anfrage/types";
import type { OrderFieldErrors } from "@/lib/form-validation/order";

type ContactFieldsProps = {
  verifiedEmail: string;
  draft: AnfrageDraft;
  errors: OrderFieldErrors;

  onChange: (field: keyof AnfrageDraft, value: string) => void;
};

const baseInputClass =
  "w-full rounded-lg border px-4 py-3 text-slate-900 outline-none transition";

function getInputClass(hasError: boolean) {
  return `${baseInputClass} ${
    hasError
      ? "border-red-400 focus:border-red-500"
      : "border-slate-300 focus:border-slate-900"
  }`;
}

export default function ContactFields({
  verifiedEmail,
  draft,
  errors,
  onChange,
}: ContactFieldsProps) {
  return (
    <>
      <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
        Kontaktdaten
      </p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <Field htmlFor="anfrage-name" label="Name *" error={errors.name}>
          <input
            id="anfrage-name" name="name"
            required
            autoComplete="name"
            value={draft.name}
            onChange={(event) => onChange("name", event.target.value)}
            className={getInputClass(Boolean(errors.name))}
            placeholder="Max Mustermann"
          />
        </Field>

        <Field htmlFor="anfrage-phone" label="Telefonnummer *" error={errors.phone}>
          <input
            id="anfrage-phone" name="phone"
            type="tel"
            required
            autoComplete="tel"
            value={draft.phone}
            onChange={(event) => onChange("phone", event.target.value)}
            className={getInputClass(Boolean(errors.phone))}
            placeholder="+49 ..."
          />
        </Field>

        <Field htmlFor="anfrage-email" label="E-Mail *" error={errors.email}>
          <input
            id="anfrage-email" name="email"
            type="email"
            required
            autoComplete="email"
            value={verifiedEmail}
            readOnly
            className={getInputClass(Boolean(errors.email))}
            placeholder="max@beispiel.de"
          />
        </Field>

        <Field htmlFor="anfrage-plz" label="PLZ *" error={errors.plz}>
          <input
            id="anfrage-plz" name="plz"
            required
            inputMode="numeric"
            autoComplete="postal-code"
            value={draft.plz}
            onChange={(event) => onChange("plz", event.target.value)}
            className={getInputClass(Boolean(errors.plz))}
            placeholder="40210"
          />
        </Field>

        <div className="sm:col-span-2">
          <Field htmlFor="anfrage-location" label="Ort" error={errors.location}>
            <input
              id="anfrage-location" name="location"
              autoComplete="address-level2"
              value={draft.location}
              onChange={(event) => onChange("location", event.target.value)}
              className={getInputClass(Boolean(errors.location))}
              placeholder="Düsseldorf"
            />
          </Field>
        </div>
      </div>
    </>
  );
}
