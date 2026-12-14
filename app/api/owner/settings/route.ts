import { NextResponse } from "next/server";
import { getOwner } from "@/lib/server/owner/auth";
import { saveOwnerSettings } from "@/lib/server/owner/settings";

export async function PATCH(request: Request) {
  const owner = await getOwner();
  if (!owner) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  try {
    const result = await saveOwnerSettings(owner.id, body);
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  } catch (error) {
    console.error("Owner settings update failed", error);
    return NextResponse.json(
      { error: "Settings unavailable" },
      { status: 503 },
    );
  }
}
