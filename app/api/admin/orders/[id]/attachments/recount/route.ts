import { NextResponse } from "next/server";

import { authorizeAdminApi } from "@/lib/server/admin/authorize-admin-api";
import { recountOrderPhotos } from "@/lib/server/admin/orders/attachments/recount-order-photos";
import { ownsDemoOrder } from "@/lib/server/demo/ownership";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  const auth = await authorizeAdminApi(request);

  if (!auth.ok) {
    return auth.response;
  }

  const { id: orderId } = await context.params;
  if (!(await ownsDemoOrder(orderId, auth.session.id)))
    return NextResponse.json(
      { error: "Auftrag nicht gefunden." },
      { status: 404 },
    );

  const result = await recountOrderPhotos(auth.adminClient, orderId);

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

  return NextResponse.json({
    success: true,
    imageCount: result.imageCount,
  });
}
