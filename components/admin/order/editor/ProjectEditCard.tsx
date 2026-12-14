import TextField from "./TextField";

type ProjectEditCardProps = {
  subject: string;
  description: string;

  editing: boolean;
  saving: boolean;

  onSubjectChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;

  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
};

export default function ProjectEditCard({
  subject,
  description,
  editing,
  saving,
  onSubjectChange,
  onDescriptionChange,
  onEdit,
  onCancel,
  onSave,
}: ProjectEditCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-950">
          Projekt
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
            id="subject"
            label="Betreff"
            value={subject}
            disabled={saving}
            onChange={onSubjectChange}
          />

          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              Beschreibung
            </label>

            <textarea
              id="description"
              rows={8}
              value={description}
              disabled={saving}
              onChange={(event) => onDescriptionChange(event.target.value)}
              className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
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
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Betreff
          </p>

          <p className="mt-1 font-semibold text-slate-950">{subject || "—"}</p>

          <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Beschreibung
          </p>

          <p className="mt-2 whitespace-pre-wrap leading-7 text-slate-700">
            {description || "—"}
          </p>
        </div>
      )}
    </section>
  );
}
