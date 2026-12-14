import { NextResponse } from "next/server";

import { authorizeAdminApi } from "@/lib/server/admin/authorize-admin-api";
import { ownsDemoOrder } from "@/lib/server/demo/ownership";
import { generateOrderThumbnails } from "@/lib/server/orders/thumbnails/generate-order-thumbnails";

const RETRY_COOLDOWN_MS = 60_000;
const recentRequests = new Map<string, number>();

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const auth = await authorizeAdminApi(request);
    if (!auth.ok) return auth.response;

    const { id: orderId } = await context.params;
    if (!(await ownsDemoOrder(orderId, auth.session.id)))
      return NextResponse.json(
        { error: "Auftrag nicht gefunden." },
        { status: 404 },
      );

    if (!orderId) {
      return NextResponse.json(
        {
          error: "Order ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const requestKey = `${auth.session.id}:${orderId}`;
    const now = Date.now();
    const lastAttempt = recentRequests.get(requestKey) ?? 0;

    if (now - lastAttempt < RETRY_COOLDOWN_MS) {
      return NextResponse.json(
        { error: "Bitte warten Sie vor dem nächsten Versuch." },
        { status: 429, headers: { "Retry-After": "60" } },
      );
    }

    recentRequests.set(requestKey, now);
    if (recentRequests.size > 1_000) {
      for (const [key, attemptedAt] of recentRequests) {
        if (now - attemptedAt >= RETRY_COOLDOWN_MS) recentRequests.delete(key);
      }
    }

    const result = await generateOrderThumbnails(orderId);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Order thumbnail generation failed:", error);

    return NextResponse.json(
      {
        error: "Thumbnail generation failed.",
      },
      {
        status: 500,
      },
    );
  }
}

