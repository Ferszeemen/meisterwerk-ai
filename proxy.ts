import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {


  if (!["GET", "HEAD", "OPTIONS"].includes(request.method) &&
    /^\/api\/(admin|owner|orders|demo)(\/|$)/.test(request.nextUrl.pathname)) {
    const fetchSite = request.headers.get("sec-fetch-site");
    const origin = request.headers.get("origin");
    const expected = process.env.APP_ORIGIN ?? request.nextUrl.origin;



    if (fetchSite === "cross-site" || (!origin && !fetchSite) ||
      (origin && origin !== expected)) {
      return NextResponse.json({ error: "Cross-origin requests are not permitted." }, { status: 403 });
    }
  }
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
