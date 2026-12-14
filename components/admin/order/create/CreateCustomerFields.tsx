type CreateCustomerFieldsProps = {
  verifiedEmail: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerPlz: string;
  customerLocation: string;
  disabled: boolean;

  onCustomerNameChange: (value: string) => void;
  onCustomerEmailChange: (value: string) => void;
  onCustomerPhoneChange: (value: string) => void;
  onCustomerPlzChange: (value: string) => void;
  onCustomerLocationChange: (value: string) => void;
};

export default function CreateCustomerFields({
  verifiedEmail,
  customerName,
  customerPhone,
  customerPlz,
  customerLocation,
  disabled,
  onCustomerNameChange,
  onCustomerPhoneChange,
  onCustomerPlzChange,
  onCustomerLocationChange,
}: CreateCustomerFieldsProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-950">Kunde</h2>

      <div className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="customer-name"
            className="mb-2 block text-sm font-semibold text-slate-900"
          >
            Name <span className="text-red-600">*</span>
          </label>

          <input
            id="customer-name"
            type="text"
            required
            value={customerName}
            disabled={disabled}
            onChange={(event) => onCustomerNameChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="customer-email"
            className="mb-2 block text-sm font-semibold text-slate-900"
          >
            E-Mail
          </label>

          <input
            id="customer-email"
            type="email"
            value={verifiedEmail}
            readOnly
            disabled={disabled}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="customer-phone"
            className="mb-2 block text-sm font-semibold text-slate-900"
          >
            Telefon
          </label>

          <input
            id="customer-phone"
            type="tel"
            value={customerPhone}
            disabled={disabled}
            onChange={(event) => onCustomerPhoneChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
          <div>
            <label
              htmlFor="customer-plz"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              PLZ
            </label>

            <input
              id="customer-plz"
              type="text"
              value={customerPlz}
              disabled={disabled}
              onChange={(event) => onCustomerPlzChange(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="customer-location"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              Ort / Standort
            </label>

            <input
              id="customer-location"
              type="text"
              value={customerLocation}
              disabled={disabled}
              onChange={(event) => onCustomerLocationChange(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
