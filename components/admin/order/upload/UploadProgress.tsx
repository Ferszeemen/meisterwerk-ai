type Props = {
  completedCount: number;
  totalCount: number;
  successfulCount: number;
  failedCount: number;
  progress: number;
};

export default function UploadProgress({
  completedCount,
  totalCount,
  successfulCount,
  failedCount,
  progress,
}: Props) {
  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-slate-900">
          Dateien werden hochgeladen…
        </p>

        <p className="text-sm font-semibold tabular-nums text-slate-700">
          {progress} %
        </p>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full bg-slate-900 transition-all duration-300"
          style={{
            width: `${progress}%`,
          }}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
        <span>
          {completedCount} von {totalCount} abgeschlossen
        </span>

        <span>{successfulCount} erfolgreich</span>

        {failedCount > 0 && (
          <span className="font-medium text-red-600">
            {failedCount} fehlgeschlagen
          </span>
        )}
      </div>
    </div>
  );
}
