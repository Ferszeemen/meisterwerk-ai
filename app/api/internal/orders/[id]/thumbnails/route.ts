import { NextResponse } from "next/server";

import { generateOrderThumbnails } from "@/lib/server/orders/thumbnails/generate-order-thumbnails";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function isValidUUID(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function getBearerToken(request: Request): string | null {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  return authorization.slice("Bearer ".length).trim();
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const expectedSecret = process.env.INTERNAL_API_SECRET;

    if (!expectedSecret) {
      console.error("INTERNAL_API_SECRET is not configured.");

      return NextResponse.json(
        {
          error: "Internal endpoint is not configured.",
        },
        {
          status: 500,
        },
      );
    }

    const providedSecret = getBearerToken(request);

    if (providedSecret !== expectedSecret) {
      return NextResponse.json(
        {
          error: "Unauthorized.",
        },
        {
          status: 401,
        },
      );
    }

    const { id: orderId } = await context.params;

    if (!isValidUUID(orderId)) {
      return NextResponse.json(
        {
          error: "Invalid order ID.",
        },
        {
          status: 400,
        },
      );
    }

    const result = await generateOrderThumbnails(orderId);

    return NextResponse.json(
      {
        success: true,
        orderId,
        ...result,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Internal thumbnail generation failed:", error);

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
