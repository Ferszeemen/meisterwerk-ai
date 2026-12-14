import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { processDemoCleanupJobs } from "@/lib/server/demo/cleanup";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const secret = process.env.INTERNAL_API_SECRET;
  const received =
    request.headers.get("authorization")?.replace(/^Bearer /i, "") ?? "";
  if (
    !secret ||
    secret.length < 32 ||
    Buffer.byteLength(secret) !== Buffer.byteLength(received) ||
    !timingSafeEqual(Buffer.from(secret), Buffer.from(received))
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const outcome = await processDemoCleanupJobs();
    return NextResponse.json(
      { ok: true, ...outcome },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Demo cleanup worker unavailable", error);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
