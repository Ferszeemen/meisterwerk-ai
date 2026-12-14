import type { FileStatus, SelectedFile } from "@/lib/admin/uploads/types";

type Props = {
  files: SelectedFile[];
  disabled: boolean;
  onRemove: (id: string) => void;
};

export default function SelectedFileList({ files, disabled, onRemove }: Props) {
  return (
    <div className="space-y-2">
      {files.map((item) => (
        <div key={item.id} className="rounded-lg bg-slate-50 px-4 py-3">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {item.file.name}
              </p>

              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500">
                  {formatFileSize(item.file.size)}
                </span>

                <FileStatusBadge status={item.status} />
              </div>
            </div>

            <button
              type="button"
              disabled={disabled}
              onClick={() => onRemove(item.id)}
              className="shrink-0 text-sm font-semibold text-red-600 transition hover:text-red-800 disabled:cursor-not-allowed disabled:text-slate-400"
            >
              Entfernen
            </button>
          </div>

          {item.error && (
            <p className="mt-2 break-words text-xs font-medium text-red-600">
              {item.error}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function FileStatusBadge({ status }: { status: FileStatus }) {
  if (status === "uploading") {
    return (
      <span className="text-xs font-semibold text-blue-600">
        ↑ Wird hochgeladen
      </span>
    );
  }

  if (status === "success") {
    return (
      <span className="text-xs font-semibold text-emerald-600">
        ✓ Hochgeladen
      </span>
    );
  }

  if (status === "error") {
    return (
      <span className="text-xs font-semibold text-red-600">
        ✕ Fehlgeschlagen
      </span>
    );
  }

  return <span className="text-xs font-medium text-slate-400">Wartet</span>;
}

function formatFileSize(bytes: number) {
  const mb = bytes / (1024 * 1024);

  if (mb >= 1) {
    return `${mb.toLocaleString("de-DE", {
      maximumFractionDigits: 1,
    })} MB`;
  }

  const kb = bytes / 1024;

  return `${kb.toLocaleString("de-DE", {
    maximumFractionDigits: 0,
  })} KB`;
}
