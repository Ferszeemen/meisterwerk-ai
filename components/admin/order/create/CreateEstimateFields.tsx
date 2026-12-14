type CreateEstimateFieldsProps = {
  min: string;
  max: string;
  disabled: boolean;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
};

export default function CreateEstimateFields({
  min,
  max,
  disabled,
  onMinChange,
  onMaxChange,
}: CreateEstimateFieldsProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-950">
        Manuelle Einschätzung
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Optionaler Preisbereich für die manuelle Einschätzung.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="manual-min"
            className="mb-2 block text-sm font-semibold text-slate-900"
          >
            Von (€)
          </label>

          <input
            id="manual-min"
            type="number"
            min="0"
            max="10000000"
            step="1"
            inputMode="numeric"
            value={min}
            disabled={disabled}
            onChange={(event) => onMinChange(event.target.value)}
            placeholder="1500"
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="manual-max"
            className="mb-2 block text-sm font-semibold text-slate-900"
          >
            Bis (€)
          </label>

          <input
            id="manual-max"
            type="number"
            min="0"
            max="10000000"
            step="1"
            inputMode="numeric"
            value={max}
            disabled={disabled}
            onChange={(event) => onMaxChange(event.target.value)}
            placeholder="2500"
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>
      </div>
    </section>
  );
}
