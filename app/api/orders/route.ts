import { NextResponse } from "next/server";

import type { CreateOrderBody } from "@/lib/server/orders/types";

import {
  getString,
  isValidUUID,
  validateCustomerOrder,
  validateFiles,
} from "@/lib/server/orders/intake-validation";

import { createOrder } from "@/lib/server/orders/create-order";
import { requireDemoSession } from "@/lib/server/demo/require-session";

export async function POST(request: Request) {
  try {
    const auth = await requireDemoSession(request);
    if (!auth.ok)
      return NextResponse.json(
        { error: "Demo-Sitzung nicht aktiv.", reason: auth.reason },
        { status: auth.status },
      );

    let body: CreateOrderBody;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          error: "Ungültige Anfrage.",
        },
        { status: 400 },
      );
    }

    const name = getString(body.name);

    const email = auth.session.verifiedEmail;

    const phone = getString(body.phone);

    const plz = getString(body.plz);

    const location = getString(body.location);

    const description = getString(body.description);

    const idempotencyKey = getString(body.idempotencyKey);

    const customerValidation = validateCustomerOrder({
      name,
      email,
      phone,
      plz,
      location,
      description,
    });

    if (!customerValidation.ok) {
      return NextResponse.json(
        {
          error: customerValidation.error,
        },
        { status: 400 },
      );
    }

    if (!isValidUUID(idempotencyKey)) {
      return NextResponse.json(
        {
          error: "Ungültige Anfrage-ID.",
        },
        { status: 400 },
      );
    }

    const fileValidation = validateFiles(body.files);

    if (!fileValidation.ok) {
      return NextResponse.json(
        {
          error: fileValidation.error,
        },
        { status: 400 },
      );
    }

    const result = await createOrder({
      session: auth.session,
      name,
      email,
      phone,
      plz,
      location,
      description,
      idempotencyKey,
      files: fileValidation.files,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          error: result.error,
          ...(result.code ? { code: result.code } : {}),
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
    console.error("Unexpected create-order error:", error);

    return NextResponse.json(
      {
        error:
          "Beim Erstellen der Anfrage ist ein unerwarteter Fehler aufgetreten.",
      },
      { status: 500 },
    );
  }
}
