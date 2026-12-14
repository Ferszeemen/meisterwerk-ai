import type { SupabaseClient } from "@supabase/supabase-js";
import { isValidUUID } from "@/lib/server/orders/intake-validation";
import type { DemoSessionResult } from "@/lib/server/demo/require-session";

import {
  isValidEmail,
  parseOptionalAmount,
  parseOptionalText,
  parseRequiredText,
  parseText,
} from "./admin-order-validation";

const ALLOWED_SOURCES = new Set([
  "website",
  "whatsapp",
  "email",
  "phone",
  "referral",
  "other",
]);

export type CreateAdminOrderBody = {
  idempotencyKey?: unknown;
  customerName?: unknown;
  customerEmail?: unknown;
  customerPhone?: unknown;
  customerPlz?: unknown;
  customerLocation?: unknown;

  subject?: unknown;
  description?: unknown;

  manualEstimateMin?: unknown;
  manualEstimateMax?: unknown;

  adminNotes?: unknown;
  source?: unknown;
};

type CreateAdminOrderResult =
  | {
      ok: true;
      order: {
        id: string;
      };
    }
  | {
      ok: false;
      status: 400 | 429 | 500;
      error: string;
    };

export async function createAdminOrder(
  adminClient: SupabaseClient,
  body: CreateAdminOrderBody,
  session: Extract<DemoSessionResult, { ok: true }>["session"],
): Promise<CreateAdminOrderResult> {
  if (
    typeof body.idempotencyKey !== "string" ||
    !isValidUUID(body.idempotencyKey)
  ) {
    return { ok: false, status: 400, error: "Ungültige Anfrage-ID." };
  }
  const source = body.source === undefined || body.source === null || body.source === "" ? "other" : body.source;
  if (typeof source !== "string" || !ALLOWED_SOURCES.has(source)) {
    return {
      ok: false,
      status: 400,
      error: "Bitte wählen Sie eine gültige Quelle aus.",
    };
  }


  const customerName = parseRequiredText(body.customerName, 200);

  const customerEmail = parseText(body.customerEmail ?? "", 320);

  const customerPhone = parseText(body.customerPhone ?? "", 100);

  const customerPlz = parseText(body.customerPlz ?? "", 20);

  const customerLocation = parseOptionalText(body.customerLocation, 200);

  const subject = parseOptionalText(body.subject, 300);

  const description = parseText(body.description ?? "", 20_000);

  const adminNotes = parseOptionalText(body.adminNotes, 20_000);

  if (
    !customerName.ok ||
    !customerEmail.ok ||
    !customerPhone.ok ||
    !customerPlz.ok ||
    !customerLocation.ok ||
    !subject.ok ||
    !description.ok ||
    !adminNotes.ok
  ) {
    return {
      ok: false,
      status: 400,
      error: "Bitte prüfen Sie die eingegebenen Daten.",
    };
  }

  if (customerEmail.value && !isValidEmail(customerEmail.value)) {
    return {
      ok: false,
      status: 400,
      error: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    };
  }

  const minResult = parseOptionalAmount(body.manualEstimateMin);

  const maxResult = parseOptionalAmount(body.manualEstimateMax);

  if (!minResult.ok || !maxResult.ok) {
    return {
      ok: false,
      status: 400,
      error: "Bitte geben Sie gültige Beträge ein.",
    };
  }

  const manualEstimateMin = minResult.value;
  const manualEstimateMax = maxResult.value;

  if (
    manualEstimateMin !== null &&
    manualEstimateMax !== null &&
    manualEstimateMin > manualEstimateMax
  ) {
    return {
      ok: false,
      status: 400,
      error: "Der Mindestbetrag darf nicht größer als der Höchstbetrag sein.",
    };
  }

  const { data: result, error: createError } = await adminClient.rpc(
    "demo_create_managed_order",
    {
      p_user_id: session.userId,
      p_session_id: session.id,
      p_ip_hash: session.ipHash,
      p_request_key: body.idempotencyKey,
      p_data: {
        customer_name: customerName.value,
        customer_phone: customerPhone.value,
        customer_plz: customerPlz.value,
        customer_location: customerLocation.value,
        subject: subject.value,
        description: description.value,
        manual_estimate_min: manualEstimateMin,
        manual_estimate_max: manualEstimateMax,
        admin_notes: adminNotes.value,
        source,
      },
    },
  );

  if (createError || result?.ok !== true || !result?.order_id) {
    console.error("Admin order creation failed:", createError);

    const reason = String(result?.reason ?? "");
    const limited = !createError && /limit|burst/.test(reason);
    if (!createError && ["invalid_request", "invalid_price_range"].includes(reason)) {
      return { ok: false, status: 400, error: "Bitte prüfen Sie die eingegebenen Daten." };
    }
    return {
      ok: false,
      status: limited ? 429 : 500,
      error: limited
        ? "Das Demo-Limit ist erreicht. Bitte warten."
        : "Der Auftrag konnte nicht erstellt werden.",
    };
  }

  return {
    ok: true,
    order: { id: result.order_id },
  };
}
