import { AI_PHOTO_LIMIT, MAX_PHOTOS } from "@/lib/anfrage/constants";

type PhotoUploadProps = {
  photos: File[];
  isSubmitting: boolean;

  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;

  onRemove: (index: number) => void;
};

export default function PhotoUpload({
  photos,
  isSubmitting,
  onChange,
  onRemove,
}: PhotoUploadProps) {
  return (
    <>
      <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
        Fotos
      </p>

      <div className="mt-6 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center">
        <label
          htmlFor="photos"
          className="inline-block cursor-pointer rounded-lg bg-white px-5 py-3 font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-100"
        >
          Fotos hinzufügen
        </label>

        <input
          id="photos"
          name="photos"
          type="file"
          accept="image/jpeg,image/png"
          multiple
          onChange={onChange}
          disabled={isSubmitting}
          className="hidden"
        />

        <p className="mt-4 text-sm text-slate-500">
          JPG oder PNG. Maximal 10 MB pro Foto, bis zu {MAX_PHOTOS} Fotos im Rahmen des gemeinsamen Demo-Speicherlimits.
        </p>
      </div>

      {photos.length > 0 && (
        <div className="mt-5 rounded-lg bg-slate-100 p-4">
          <p className="font-semibold text-slate-900">
            {photos.length}{" "}
            {photos.length === 1 ? "Foto ausgewählt" : "Fotos ausgewählt"}
          </p>

          <div className="mt-3 space-y-2">
            {photos.map((file, index) => (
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

      {photos.length > AI_PHOTO_LIMIT && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm leading-6 text-amber-900">
            Sie haben mehr als {AI_PHOTO_LIMIT} Fotos ausgewählt. Die Anfrage wird gespeichert; eine automatische KI-Einschätzung erfolgt in diesem Fall nicht. Eine manuelle Prüfung ist erforderlich.
          </p>
        </div>
      )}
    </>
  );
}
