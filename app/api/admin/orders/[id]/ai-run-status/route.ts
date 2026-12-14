import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminApi } from "@/lib/server/admin/authorize-admin-api";
import { ownsDemoOrder } from "@/lib/server/demo/ownership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: NextRequest, context: RouteContext) {
  const authorization = await authorizeAdminApi(request);

  if (!authorization.ok) {
    return authorization.response;
  }

  const { id } = await context.params;
  const orderId = id.trim();
  const runId = request.nextUrl.searchParams.get("runId");

  if (!UUID_REGEX.test(orderId) || !runId || !UUID_REGEX.test(runId)) {
    return NextResponse.json({ error: "Ungültige ID." }, { status: 400 });
  }
  if (!(await ownsDemoOrder(orderId, authorization.session.id))) {
    return NextResponse.json(
      { error: "KI-Durchlauf nicht gefunden." },
      { status: 404 },
    );
  }

  const { data, error } = await authorization.adminClient
    .from("ai_manual_runs")
    .select("status")
    .eq("id", runId)
    .eq("order_id", orderId)
    .maybeSingle();

  if (error) {
    console.error("AI run status query failed:", error);

    return NextResponse.json(
      { error: "KI-Status konnte nicht geladen werden." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "KI-Durchlauf nicht gefunden." },
      { status: 404 },
    );
  }

  return NextResponse.json(
    { status: data.status },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
