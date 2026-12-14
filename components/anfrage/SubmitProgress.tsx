type SubmitProgressProps = {
  status: string;
  progress: number;
};

export default function SubmitProgress({
  status,
  progress,
}: SubmitProgressProps) {
  return (
    <div className="mt-8">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-slate-700">{status}</p>

        <p className="text-sm font-semibold text-slate-900">{progress}%</p>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-slate-900 transition-all duration-300"
          style={{
            width: `${progress}%`,
          }}
        />
      </div>

      <p className="mt-3 text-xs text-slate-500">
        Bitte schließen Sie diese Seite während des Uploads nicht.
      </p>
    </div>
  );
}
