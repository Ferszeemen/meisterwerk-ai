import { NextResponse } from "next/server";

import { authorizeAdminApi } from "@/lib/server/admin/authorize-admin-api";
import {
  createAdminOrder,
  type CreateAdminOrderBody,
} from "@/lib/server/admin/orders/create-order";

export async function POST(request: Request) {
  const auth = await authorizeAdminApi(request);

  if (!auth.ok) {
    return auth.response;
  }

  let body: CreateAdminOrderBody;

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

  const result = await createAdminOrder(auth.adminClient, body, auth.session);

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

  return NextResponse.json(
    {
      success: true,
      order: result.order,
    },
    {
      status: 201,
    },
  );
}
