import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getOwner() {
  const ownerId = process.env.OWNER_AUTH_USER_ID;
  if (!ownerId || !/^[a-f0-9-]{36}$/i.test(ownerId)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (
    error ||
    !data.user ||
    data.user.id !== ownerId ||
    !data.user.email_confirmed_at
  )
    return null;
  return { id: data.user.id, email: data.user.email ?? "" };
}

export async function requireOwner() {
  const owner = await getOwner();
  if (!owner) redirect("/owner/login");
  return owner;
}
