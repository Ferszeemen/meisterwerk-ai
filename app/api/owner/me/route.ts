import { NextResponse } from "next/server";
import { getOwner } from "@/lib/server/owner/auth";
export async function GET() {
  const owner = await getOwner();
  return NextResponse.json(
    owner ? { ok: true, email: owner.email } : { ok: false },
    { status: owner ? 200 : 403, headers: { "Cache-Control": "no-store" } },
  );
}
