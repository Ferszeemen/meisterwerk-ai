import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  getPendingUploads,
  uploadPlanMatchesFiles,
  createRecoveryUploadPlan,
} from "@/lib/server/orders/upload-plan";
import { AI_IMAGE_LIMIT } from "@/lib/server/orders/constants";
import type {
  CreateOrderResult,
  IncomingFile,
} from "@/lib/server/orders/types";
import type { DemoSessionResult } from "@/lib/server/demo/require-session";

type Session = Extract<DemoSessionResult, { ok: true }>["session"];

export type CreateOrderInput = {
  session: Session;
  name: string;
  email: string;
  phone: string;
  plz: string;
  location: string;
  description: string;
  idempotencyKey: string;
  files: IncomingFile[];
};

export async function createOrder(
  input: CreateOrderInput,
): Promise<CreateOrderResult> {
  const admin = createAdminClient();
  const { session, files } = input;
  const { data, error } = await admin.rpc("demo_create_intake_order", {
    p_user_id: session.userId,
    p_session_id: session.id,
    p_ip_hash: session.ipHash,
    p_idempotency_key: input.idempotencyKey,
    p_name: input.name,
    p_phone: input.phone,
    p_plz: input.plz,
    p_location: input.location,
    p_description: input.description,
    p_files: files,
  });

  if (error) {
    console.error("Demo intake order RPC failed:", error.code);
    return {
      ok: false,
      status: 500,
      error: "Die Anfrage konnte nicht gespeichert werden.",
    };
  }
  if (!data || data.ok !== true || typeof data.order_id !== "string") {
    const reason = String(data?.reason ?? "");
    const limited = /limit|burst/.test(String(data?.reason ?? ""));
    return {
      ok: false,
      status: reason === "upload_plan_mismatch" ? 409 : limited ? 429 : 500,
      code:
        reason === "upload_plan_mismatch" ? "UPLOAD_PLAN_MISMATCH" : undefined,
      error:
        reason === "upload_plan_mismatch"
          ? "Der Upload-Plan wurde geändert. Bitte starten Sie eine neue Anfrage."
          : reason === "session_storage_limit"
            ? "Das Datei- oder Speicherlimit Ihrer Demo-Sitzung ist erreicht (insgesamt 100 Dateien und 200 MB). Bitte reduzieren Sie die Dateiauswahl."
          : reason === "file_limit"
            ? "Die ausgewählten Dateien überschreiten das zulässige Datei- oder Größenlimit."
          : reason === "session_order_limit"
            ? "Das Auftragslimit Ihrer Demo-Sitzung ist erreicht."
          : limited
            ? "Das Demo-Limit ist erreicht. Bitte warten Sie einen Moment."
            : "Die Anfrage konnte nicht erstellt werden.",
    };
  }

  const { data: order, error: orderError } = await admin
    .from("orders")
    .select("id, intake_status, requires_manual_estimate")
    .eq("id", data.order_id)
    .eq("demo_session_id", session.id)
    .maybeSingle();
  if (orderError || !order)
    return {
      ok: false,
      status: 500,
      error: "Auftrag konnte nicht geladen werden.",
    };

  if (order.intake_status === "ready") {
    return {
      ok: true,
      status: 200,
      data: {
        success: true,
        duplicate: true,
        alreadyFinalized: true,
        orderId: order.id,
        intakeStatus: "ready",
        requiresManualEstimate: order.requires_manual_estimate,
        uploads: [],
      },
    };
  }

  const pending = await getPendingUploads(admin, order.id);
  if (!uploadPlanMatchesFiles(pending, files)) {
    return {
      ok: false,
      status: 409,
      code: "UPLOAD_PLAN_MISMATCH",
      error:
        "Der Upload-Plan wurde geändert. Bitte starten Sie eine neue Anfrage.",
    };
  }

  const uploads = await createRecoveryUploadPlan(admin, pending);
  return {
    ok: true,
    status: data.duplicate === true ? 200 : 201,
    data: {
      success: true,
      duplicate: data.duplicate === true,
      alreadyFinalized: false,
      orderId: order.id,
      intakeStatus: "uploading",
      requiresManualEstimate:
        files.filter((f) => f.attachmentType === "photo").length >
        AI_IMAGE_LIMIT,
      uploads,
    },
  };
}
