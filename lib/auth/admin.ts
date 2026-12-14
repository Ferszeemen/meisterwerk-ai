import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireDemoSession } from "@/lib/server/demo/require-session";

export async function requireAdmin(destination: "/admin" | "/anfrage" = "/admin") {
  const request = new Request("http://localhost/admin", {
    headers: await headers(),
  });
  const result = await requireDemoSession(request);
  if (!result.ok) redirect(destination === "/anfrage" ? "/demo/login?next=anfrage" : "/demo/login");
  return result.session;
}

export async function isAdmin() {
  const request = new Request("http://localhost/admin", {
    headers: await headers(),
  });
  return (await requireDemoSession(request)).ok;
}
