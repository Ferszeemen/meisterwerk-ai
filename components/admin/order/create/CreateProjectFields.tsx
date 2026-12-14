type CreateProjectFieldsProps = {
  subject: string;
  description: string;
  disabled: boolean;
  onSubjectChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
};

export default function CreateProjectFields({
  subject,
  description,
  disabled,
  onSubjectChange,
  onDescriptionChange,
}: CreateProjectFieldsProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-950">
        Projekt
      </h2>

      <div className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="subject"
            className="mb-2 block text-sm font-semibold text-slate-900"
          >
            Betreff
          </label>

          <input
            id="subject"
            type="text"
            value={subject}
            disabled={disabled}
            onChange={(event) => onSubjectChange(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>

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
            disabled={disabled}
            onChange={(event) => onDescriptionChange(event.target.value)}
            className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
        </div>
      </div>
    </section>
  );
}
