import { Card, InfoBlock } from "@/components/admin/order/primitives";

type SystemCardProps = {
  orderId: string;
  createdAt: string | null;
  updatedAt: string | null;
};

export default function SystemCard({
  orderId,
  createdAt,
  updatedAt,
}: SystemCardProps) {
  return (
    <Card title="System">
      <InfoBlock label="Auftrags-ID" value={orderId} />

      <InfoBlock label="Erstellt" value={formatDate(createdAt)} />

      <InfoBlock label="Aktualisiert" value={formatDate(updatedAt)} />
    </Card>
  );
}

function formatDate(value: string | null) {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
