type ContactRowProps = {
  label: string;
  value: string;
  href?: string;
  external?: boolean;
  copied: boolean;
  onCopy: () => void;
};

export default function ContactRow({
  label,
  value,
  href,
  external = false,
  copied,
  onCopy,
}: ContactRowProps) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>

      <div className="mt-1 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {href && value ? (
            <a
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
              className="break-words font-medium text-slate-950 underline decoration-slate-300 underline-offset-4 transition hover:decoration-slate-900"
            >
              {value}
            </a>
          ) : (
            <p className="break-words font-medium text-slate-950">
              {value || "—"}
            </p>
          )}
        </div>

        {value && (
          <button
            type="button"
            onClick={onCopy}
            className="shrink-0 cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-950"
          >
            {copied ? "Kopiert" : "Kopieren"}
          </button>
        )}
      </div>
    </div>
  );
}
