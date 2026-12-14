import { NextResponse } from "next/server";

import { authorizeAdminApi } from "@/lib/server/admin/authorize-admin-api";
import { prepareAdminAttachmentUpload } from "@/lib/server/admin/orders/attachments/upload/prepare-attachment-upload";
import type { PrepareAdminAttachmentUploadBody } from "@/lib/server/admin/orders/attachments/upload/upload-validation";
import { ownsDemoOrder } from "@/lib/server/demo/ownership";
import { reserveDemoAction, finishDemoAction } from "@/lib/server/demo/limits";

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
  const quota = await reserveDemoAction(auth.session, "upload", {
    order_id: orderId,
  });
  if (!quota.ok)
    return NextResponse.json(
      {
        error: "Upload-Limit erreicht. Bitte später erneut versuchen.",
        reason: quota.reason,
      },
      { status: 429 },
    );

  let body: PrepareAdminAttachmentUploadBody;

  try {
    body = await request.json();
  } catch {
    await finishDemoAction(auth.session, quota.eventId, false);
    return NextResponse.json(
      {
        error: "Ungültige Anfrage.",
      },
      {
        status: 400,
      },
    );
  }

  const result = await prepareAdminAttachmentUpload(
    auth.adminClient,
    orderId,
    body,
    auth.session.id,
  );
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
    upload: result.upload,
  });
}
