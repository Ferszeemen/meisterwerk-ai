type DocumentUploadProps = {
  documents: File[];
  isSubmitting: boolean;

  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;

  onRemove: (index: number) => void;
};

export default function DocumentUpload({
  documents,
  isSubmitting,
  onChange,
  onRemove,
}: DocumentUploadProps) {
  return (
    <div className="mt-8">
      <p className="text-sm font-semibold text-slate-900">
        Dokumente <span className="font-normal text-slate-500">(optional)</span>
      </p>

      <p className="mt-1 text-sm text-slate-500">
        Zum Beispiel Pläne, Angebote oder Leistungsverzeichnisse.
      </p>

      <div className="mt-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center">
        <label
          htmlFor="documents"
          className="inline-block cursor-pointer rounded-lg bg-white px-5 py-3 font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-100"
        >
          Dokumente hinzufügen
        </label>

        <input
          id="documents"
          name="documents"
          type="file"
          accept="application/pdf"
          multiple
          onChange={onChange}
          disabled={isSubmitting}
          className="hidden"
        />

        <p className="mt-4 text-sm text-slate-500">
          PDF. Maximal 20 MB pro Dokument, maximal 10 Dokumente im Rahmen des gemeinsamen Demo-Speicherlimits.
        </p>
      </div>

      {documents.length > 0 && (
        <div className="mt-5 rounded-lg bg-slate-100 p-4">
          <p className="font-semibold text-slate-900">
            {documents.length}{" "}
            {documents.length === 1
              ? "Dokument ausgewählt"
              : "Dokumente ausgewählt"}
          </p>

          <div className="mt-3 space-y-2">
            {documents.map((file, index) => (
              <div
                key={`${file.name}-${file.size}-${index}`}
                className="flex items-center justify-between gap-4 rounded-lg bg-white px-3 py-2"
              >
                <p className="min-w-0 truncate text-sm text-slate-600">
                  {file.name}
                </p>

                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  disabled={isSubmitting}
                  className="shrink-0 cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-200 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Entfernen
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
