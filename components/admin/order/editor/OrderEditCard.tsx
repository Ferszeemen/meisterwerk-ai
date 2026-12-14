type OrderEditCardProps = {
  status: string;
  min: string;
  max: string;
  saving: boolean;

  onStatusChange: (value: string) => void;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  onSave: () => void;
};

export default function OrderEditCard({
  status,
  min,
  max,
  saving,
  onStatusChange,
  onMinChange,
  onMaxChange,
  onSave,
}: OrderEditCardProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void onSave();
      }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 className="text-xl font-bold tracking-tight text-slate-950">
        Auftrag bearbeiten
      </h2>

      <div className="mt-6">
        <label
          htmlFor="status"
          className="mb-2 block text-sm font-semibold text-slate-900"
        >
          Status
        </label>

        <select
          id="status"
          value={status}
          disabled={saving}
          onChange={(event) => onStatusChange(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
        >
          <option value="in_progress">Neu</option>

          <option value="in_execution">In Bearbeitung</option>

          <option value="completed">Abgeschlossen</option>
        </select>
      </div>

      <div className="my-8 border-t border-slate-200" />

      <p className="text-sm font-semibold text-slate-950">
        Manuelle Einschätzung
      </p>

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
            disabled={saving}
            onChange={(event) => onMinChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
            placeholder="1500"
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
            disabled={saving}
            onChange={(event) => onMaxChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
            placeholder="2500"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="mt-6 w-full cursor-pointer rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {saving ? "Wird gespeichert..." : "Änderungen speichern"}
      </button>
    </form>
  );
}
