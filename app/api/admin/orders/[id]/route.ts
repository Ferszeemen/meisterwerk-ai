import { NextResponse } from "next/server";

import { authorizeAdminApi } from "@/lib/server/admin/authorize-admin-api";
import {
  updateAdminOrder,
  type UpdateAdminOrderBody,
} from "@/lib/server/admin/orders/update-order";
import { deleteAdminOrder } from "@/lib/server/admin/orders/delete-order";
import { ownsDemoOrder } from "@/lib/server/demo/ownership";
import { reserveDemoAction, finishDemoAction } from "@/lib/server/demo/limits";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await authorizeAdminApi(request);

  if (!auth.ok) {
    return auth.response;
  }

  const { id } = await context.params;
  if (!(await ownsDemoOrder(id, auth.session.id))) {
    return NextResponse.json(
      { error: "Auftrag nicht gefunden." },
      { status: 404 },
    );
  }

  let body: UpdateAdminOrderBody;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: "Ungültige Anfrage.",
      },
      {
        status: 400,
      },
    );
  }

  const result = await updateAdminOrder(
    auth.adminClient,
    id,
    body,
    auth.session,
  );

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
    order: result.order,
  });
}

export async function DELETE(request: Request, context: RouteContext) {
  const auth = await authorizeAdminApi(request);

  if (!auth.ok) {
    return auth.response;
  }

  const { id } = await context.params;
  if (!(await ownsDemoOrder(id, auth.session.id))) {
    return NextResponse.json(
      { error: "Auftrag nicht gefunden." },
      { status: 404 },
    );
  }
  const quota = await reserveDemoAction(auth.session, "order_edit", {
    order_id: id,
  });
  if (!quota.ok)
    return NextResponse.json(
      { error: "Zu viele Änderungen. Bitte warten.", reason: quota.reason },
      { status: 429 },
    );

  const result = await deleteAdminOrder(auth.adminClient, id, auth.session.id);
  await finishDemoAction(auth.session, quota.eventId, result.ok);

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
  });
}
