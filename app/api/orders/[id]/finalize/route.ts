import { NextResponse } from "next/server";

import { isValidUUID } from "@/lib/server/orders/intake-validation";

import { finalizeOrder } from "@/lib/server/orders/finalize/finalize-order";
import { requireDemoSession } from "@/lib/server/demo/require-session";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const auth = await requireDemoSession(request);
    if (!auth.ok)
      return NextResponse.json(
        { error: "Demo-Sitzung nicht aktiv.", reason: auth.reason },
        { status: auth.status },
      );
    const { id: orderId } = await context.params;

    if (!isValidUUID(orderId)) {
      return NextResponse.json(
        {
          error: "Ungültige Anfrage-ID.",
        },
        { status: 400 },
      );
    }

    const result = await finalizeOrder(orderId, auth.session.id);

    if (!result.ok) {
      return NextResponse.json(
        {
          error: result.error,
        },
        {
          status: result.status,
        },
      );
    }

    return NextResponse.json(result.data, {
      status: result.status,
    });
  } catch (error) {
    console.error("Unexpected finalize-order error:", error);

    return NextResponse.json(
      {
        error:
          "Beim Abschließen der Anfrage ist ein unerwarteter Fehler aufgetreten.",
      },
      { status: 500 },
    );
  }
}
