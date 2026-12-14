import type { SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import type { DemoSessionResult } from "@/lib/server/demo/require-session";
import {
  isValidEmail,
  parseOptionalAmount,
  parseOptionalText,
  parseRequiredText,
  parseText,
} from "./admin-order-validation";

const ALLOWED_STATUSES = new Set(["in_progress", "in_execution", "completed"]);

export type UpdateAdminOrderBody = {
  status?: unknown;

  manualEstimateMin?: unknown;
  manualEstimateMax?: unknown;

  customerName?: unknown;
  customerEmail?: unknown;
  customerPhone?: unknown;
  customerPlz?: unknown;
  customerLocation?: unknown;

  subject?: unknown;
  description?: unknown;

  adminNotes?: unknown;
};

type UpdateAdminOrderResult =
  | {
      ok: true;
      order: {
        id: string;
        status: string;
        customer_name: string;
        customer_email: string;
        customer_phone: string;
        customer_plz: string;
        customer_location: string | null;
        subject: string | null;
        description: string;
        manual_estimate_min: number | null;
        manual_estimate_max: number | null;
        admin_notes: string | null;
      };
    }
  | {
      ok: false;
      status: 400 | 403 | 404 | 409 | 429 | 503 | 500;
      error: string;
    };

export async function updateAdminOrder(
  adminClient: SupabaseClient,
  orderId: string,
  body: UpdateAdminOrderBody,
  session: Extract<DemoSessionResult, { ok: true }>["session"],
): Promise<UpdateAdminOrderResult> {
  const status = typeof body.status === "string" ? body.status : "";

  if (!ALLOWED_STATUSES.has(status)) {
    return {
      ok: false,
      status: 400,
      error: "Ungültiger Auftragsstatus.",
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

  const customerName = parseRequiredText(body.customerName, 200);

  const customerEmail = parseText(body.customerEmail, 320);

  const customerPhone = parseText(body.customerPhone, 100);

  const customerPlz = parseText(body.customerPlz, 20);

  const customerLocation = parseOptionalText(body.customerLocation, 200);

  const subject = parseOptionalText(body.subject, 300);

  const description = parseText(body.description, 20_000);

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

  const { data: result, error: updateError } = await adminClient.rpc(
    "demo_update_managed_order",
    {
      p_user_id: session.userId,
      p_session_id: session.id,
      p_ip_hash: session.ipHash,
      p_order_id: orderId,
      p_request_key: randomUUID(),
      p_data: {
        status,
        manual_estimate_min: manualEstimateMin,
        manual_estimate_max: manualEstimateMax,
        customer_name: customerName.value,
        customer_phone: customerPhone.value,
        customer_plz: customerPlz.value,
        customer_location: customerLocation.value,
        subject: subject.value,
        description: description.value,
        admin_notes: adminNotes.value,
      },
    },
  );

  if (updateError) {
    console.error("Admin order update failed:", updateError);

    return {
      ok: false,
      status: 500,
      error: "Der Auftrag konnte nicht gespeichert werden.",
    };
  }

  if (result?.ok !== true || !result.order) {
    switch (result?.reason) {
      case "invalid_request":
      case "invalid_price_range":
        return { ok: false, status: 400, error: "Bitte prüfen Sie die eingegebenen Daten." };
      case "order_not_owned":
        return { ok: false, status: 404, error: "Auftrag nicht gefunden." };
      case "user_minute_limit":
        return { ok: false, status: 429, error: "Zu viele Änderungen innerhalb einer Minute. Bitte warten Sie kurz." };
      case "session_inactive":
      case "email_not_verified":
        return { ok: false, status: 403, error: "Demo-Sitzung nicht aktiv. Bitte melden Sie sich erneut an." };
      case "demo_disabled":
        return { ok: false, status: 503, error: "Die Demo ist momentan deaktiviert." };
      case "request_in_progress":
      case "request_key_reused":
        return { ok: false, status: 409, error: "Die Änderung konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut." };
      default:
        console.error("Admin order update rejected:", result?.reason);
        return { ok: false, status: 500, error: "Der Auftrag konnte nicht gespeichert werden." };
    }
  }

  return {
    ok: true,
    order: result.order,
  };
}
