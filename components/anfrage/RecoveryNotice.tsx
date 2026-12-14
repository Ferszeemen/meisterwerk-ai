type RecoveryNoticeProps = {
  onStartNewRequest: () => void;
};

export default function RecoveryNotice({
  onStartNewRequest,
}: RecoveryNoticeProps) {
  return (
    <div className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-5">
      <p className="font-semibold text-amber-950">
        Unvollständiger Upload erkannt
      </p>

      <p className="mt-2 text-sm leading-6 text-amber-900">
        Die Anfrage wurde nach dem Neuladen wiederhergestellt. Bitte wählen Sie
        dieselben Fotos und Dokumente erneut aus. Bereits vollständig
        hochgeladene Dateien werden automatisch erkannt und nicht erneut
        hochgeladen.
      </p>

      <button
        type="button"
        onClick={onStartNewRequest}
        className="mt-3 text-sm font-semibold text-amber-950 cursor-pointer underline"
      >
        Neue Anfrage starten
      </button>
    </div>
  );
}
