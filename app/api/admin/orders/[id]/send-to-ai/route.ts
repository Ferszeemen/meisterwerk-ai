import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminApi } from "@/lib/server/admin/authorize-admin-api";
import { ownsDemoOrder } from "@/lib/server/demo/ownership";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type ClaimResult = {
  claimed: boolean;
  reason: string | null;
  run_id: string | null;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function jsonError(message: string, status: number, reason?: string) {
  return NextResponse.json(
    {
      success: false,
      error: message,
      ...(reason ? { reason } : {}),
    },
    { status },
  );
}

function getClaimError(reason: string | null): string {
  switch (reason) {
    case "fuenf_minuten_warten":
      return "Bitte warten Sie 5 Minuten vor dem nächsten KI-Start.";

    case "tageslimit_erreicht":
      return "Maximal 3 KI-Starts innerhalb von 24 Stunden erlaubt.";

    case "bereits_in_bearbeitung":
      return "Dieser Auftrag wird bereits von der KI verarbeitet.";

    case "auftrag_nicht_bereit":
      return "Der Auftrag ist noch nicht bereit für die KI-Analyse.";

    case "auftrag_nicht_gefunden":
      return "Der Auftrag wurde nicht gefunden.";

    case "ungueltige_anfrage":
      return "Ungültige Anfrage. Bitte versuchen Sie es erneut.";

    case "ai_user_limit":
    case "ai_ip_limit":
    case "ai_global_limit":
    case "ai_concurrency_limit":
    case "manual_order_limit":
    case "manual_cooldown":
      return "Das Demo-KI-Kontingent ist derzeit ausgeschöpft. Bitte versuchen Sie es später erneut.";

    case "session_inactive":
      return "Ihre Demo-Sitzung ist nicht mehr aktiv.";

    default:
      return "Der KI-Start wurde abgelehnt.";
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  let authorization: Awaited<ReturnType<typeof authorizeAdminApi>>;

  try {
    authorization = await authorizeAdminApi(request);
  } catch (error) {
    console.error("Admin authorization failed:", error);
    return jsonError(
      "Die Berechtigung konnte nicht überprüft werden.",
      500,
      "authorization_error",
    );
  }

  if (!authorization.ok) {
    return authorization.response;
  }

  const { id } = await context.params;
  const orderId = id.trim();

  if (!UUID_REGEX.test(orderId)) {
    return jsonError("Ungültige Auftrags-ID.", 400, "invalid_order_id");
  }
  if (!(await ownsDemoOrder(orderId, authorization.session.id))) {
    return jsonError(
      "Der Auftrag wurde nicht gefunden.",
      404,
      "order_not_found",
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return jsonError("Ungültige JSON-Daten.", 400, "invalid_json");
  }

  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body) ||
    !("sendEmail" in body) ||
    typeof body.sendEmail !== "boolean"
  ) {
    return jsonError(
      "Ungültige E-Mail-Einstellung.",
      400,
      "invalid_send_email",
    );
  }

  const sendEmail = body.sendEmail;

  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  const webhookSecret = process.env.N8N_WEBHOOK_SECRET;

  if (!webhookUrl || !webhookSecret) {
    console.error("Manual AI webhook configuration is missing.");
    return jsonError(
      "KI-Dienst ist momentan nicht verfügbar.",
      503,
      "service_unavailable",
    );
  }

  const supabase = authorization.adminClient;

  let claim: ClaimResult | null;
  try {
    const { data, error } = await supabase.rpc(
      "demo_claim_manual_ai_processing",
      {
        p_order_id: orderId,
        p_send_email: sendEmail,
        p_user_id: authorization.session.userId,
        p_session_id: authorization.session.id,
        p_ip_hash: authorization.session.ipHash,
      },
    );

    if (error) {
      console.error("Manual AI claim failed:", error);
      return jsonError(
        "KI-Start konnte nicht reserviert werden.",
        500,
        "claim_failed",
      );
    }

    claim = (Array.isArray(data) ? data[0] : data) as ClaimResult | null;
  } catch (error) {
    console.error("Manual AI claim request failed:", error);

    return jsonError(
      "Die Verbindung zur Datenbank ist fehlgeschlagen. Bitte den Auftragsstatus prüfen.",
      503,
      "claim_uncertain",
    );
  }

  if (!claim?.claimed || !claim.run_id) {
    const reason = claim?.reason ?? "claim_rejected";
    return jsonError(
      getClaimError(reason),
      /^(ai_|manual_)/.test(reason) ? 429 : 409,
      reason,
    );
  }

  const runId = claim.run_id;

  let webhookResponse: Response;

  try {
    webhookResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Secret": webhookSecret,
      },
      body: JSON.stringify({
        trigger: "manual",
        orderId,
        runId,
        sendEmail,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    console.error("Manual AI webhook delivery uncertain:", {
      orderId,
      runId,
      error,
    });

    return jsonError(
      "Der KI-Start konnte nicht bestätigt werden. Bitte den Auftragsstatus prüfen, bevor Sie es erneut versuchen.",
      502,
      "delivery_uncertain",
    );
  }

  if (!webhookResponse.ok) {
    console.error("Manual AI webhook returned an error:", {
      orderId,
      runId,
      status: webhookResponse.status,
    });

    let cancellationConfirmed = false;

    try {
      const { data, error } = await supabase.rpc("demo_cancel_manual_ai_run", {
        p_run_id: runId,
      });

      cancellationConfirmed = !error && data === true;

      if (error) {
        console.error("Manual AI cancellation failed:", error);
      }
    } catch (error) {
      console.error("Manual AI cancellation request failed:", error);
    }

    if (!cancellationConfirmed) {
      return jsonError(
        "Der KI-Start ist unklar. Bitte den Auftragsstatus prüfen, bevor Sie es erneut versuchen.",
        502,
        "delivery_uncertain",
      );
    }

    return jsonError(
      "Der KI-Workflow konnte nicht gestartet werden.",
      502,
      "webhook_rejected",
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "KI-Analyse wurde gestartet.",
      orderId,
      runId,
      sendEmail,
    },
    { status: 202 },
  );
}
