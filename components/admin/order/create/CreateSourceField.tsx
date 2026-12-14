type CreateSourceFieldProps = {
  source: string;
  disabled: boolean;
  onSourceChange: (value: string) => void;
};

export default function CreateSourceField({
  source,
  disabled,
  onSourceChange,
}: CreateSourceFieldProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-950">
        Quelle
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Woher ist die Anfrage gekommen?
      </p>

      <div className="mt-5">
        <label
          htmlFor="source"
          className="mb-2 block text-sm font-semibold text-slate-900"
        >
          Anfragequelle
        </label>

        <select
          id="source"
          value={source}
          disabled={disabled}
          onChange={(event) => onSourceChange(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
        >
          <option value="website">Website</option>

          <option value="whatsapp">WhatsApp</option>

          <option value="email">E-Mail</option>

          <option value="phone">Telefon</option>

          <option value="referral">Empfehlung</option>

          <option value="other">Sonstiges</option>
        </select>
      </div>
    </section>
  );
}
