import DeleteOrderButton from "@/components/admin/order/DeleteOrderButton";

type DangerZoneProps = {
  orderId: string;
};

export default function DangerZone({ orderId }: DangerZoneProps) {
  return (
    <section className="rounded-2xl border border-red-200 bg-red-50 p-6">
      <div className="flex flex-col gap-5">
        <div>
          <h2 className="text-base font-semibold text-red-900">
            Gefahrenbereich
          </h2>

          <p className="mt-1 text-sm leading-6 text-red-700">
            Löscht diesen Auftrag einschließlich aller Fotos, Dokumente und
            zugehörigen Daten dauerhaft.
          </p>
        </div>

        <DeleteOrderButton orderId={orderId} />
      </div>
    </section>
  );
}
