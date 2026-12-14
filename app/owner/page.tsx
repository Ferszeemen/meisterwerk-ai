import { requireOwner } from "@/lib/server/owner/auth";
import { loadOwnerDashboard } from "@/lib/server/owner/dashboard";
import OwnerConsole from "@/components/owner/OwnerConsole";

export const metadata = { title: "Owner Console" };

export const dynamic = "force-dynamic";

export default async function OwnerPage() {
  const owner = await requireOwner();
  const dashboard = await loadOwnerDashboard();
  return <OwnerConsole ownerEmail={owner.email} dashboard={dashboard} />;
}
