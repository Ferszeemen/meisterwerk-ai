type AdminNotesCardProps = {
  value: string;
  saving: boolean;

  onChange: (value: string) => void;
  onSave: () => void;
};

export default function AdminNotesCard({
  value,
  saving,
  onChange,
  onSave,
}: AdminNotesCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-950">
        Notizen
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Interne Notizen. Diese Informationen werden dem Kunden nicht angezeigt.
      </p>

      <textarea
        rows={7}
        value={value}
        disabled={saving}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Interne Notiz hinzufügen..."
        className="mt-5 w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
      />

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={onSave}
          className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {saving ? "Wird gespeichert..." : "Notizen speichern"}
        </button>
      </div>
    </section>
  );
}
