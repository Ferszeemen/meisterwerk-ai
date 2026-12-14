import DeleteAttachmentButton from "@/components/admin/order/DeleteAttachmentButton";

type Document = {
  id: string;
  original_name: string;
  size_bytes: number;
  uploaded_by: string;
  originalUrl: string | null;
};

type DocumentsCardProps = {
  orderId: string;
  documents: Document[];
  attachmentsError: boolean;
};

export default function DocumentsCard({
  orderId,
  documents,
  attachmentsError,
}: DocumentsCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-950">
        Dokumente ({documents.length})
      </h2>

      <div className="mt-6">
        {attachmentsError ? (
          <ErrorMessage>
            Die Dokumente konnten nicht geladen werden.
          </ErrorMessage>
        ) : documents.length === 0 ? (
          <EmptyMessage>Keine Dokumente vorhanden.</EmptyMessage>
        ) : (
          <div className="divide-y divide-slate-200">
            {documents.map((document) => (
              <div
                key={document.id}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-start gap-3">
                    <span aria-hidden="true" className="text-xl">
                      📄
                    </span>

                    <div className="min-w-0">
                      <p className="break-words font-semibold text-slate-950">
                        {document.original_name}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {formatFileSize(Number(document.size_bytes))}
                        {" · "}
                        {document.uploaded_by === "admin"
                          ? "Vom Admin hochgeladen"
                          : "Vom Kunden hochgeladen"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {document.originalUrl ? (
                    <a
                      href={document.originalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-fit rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      Öffnen
                    </a>
                  ) : (
                    <span className="text-sm font-medium text-slate-400">
                      Nicht verfügbar
                    </span>
                  )}

                  <DeleteAttachmentButton
                    orderId={orderId}
                    attachmentId={document.id}
                    fileName={document.original_name}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ErrorMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4">
      <p className="text-sm font-medium text-red-700">{children}</p>
    </div>
  );
}

function EmptyMessage({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-slate-500">{children}</p>;
}

function formatFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 KB";
  }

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
