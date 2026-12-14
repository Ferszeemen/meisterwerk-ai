import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOwner } from "@/lib/server/owner/auth";

type Context = { params: Promise<{ id: string }> };
export async function POST(_request: Request, context: Context) {
  const owner = await getOwner();
  if (!owner) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await context.params;
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: "Invalid session ID" }, { status: 400 });
  }
  const { data, error } = await createAdminClient().rpc(
    "demo_owner_end_session",
    {
      p_session_id: id,
      p_owner_id: owner.id,
    },
  );
  if (error) {
    console.error("Owner session termination failed", error.code);
    return NextResponse.json(
      { error: "Session could not be ended" },
      { status: 503 },
    );
  }
  return NextResponse.json(
    { ok: data === true },
    { status: data === true ? 200 : 409 },
  );
}
