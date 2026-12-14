import { NextResponse } from "next/server";

import { authorizeAdminApi } from "@/lib/server/admin/authorize-admin-api";
import { deleteAdminAttachment } from "@/lib/server/admin/orders/attachments/delete-attachment";
import { ownsDemoOrder } from "@/lib/server/demo/ownership";

type RouteContext = {
  params: Promise<{
    id: string;
    attachmentId: string;
  }>;
};

export async function DELETE(request: Request, context: RouteContext) {
  const auth = await authorizeAdminApi(request);

  if (!auth.ok) {
    return auth.response;
  }

  const { id: orderId, attachmentId } = await context.params;
  if (!(await ownsDemoOrder(orderId, auth.session.id)))
    return NextResponse.json(
      { error: "Auftrag nicht gefunden." },
      { status: 404 },
    );

  if (!orderId || !attachmentId) {
    return NextResponse.json(
      {
        success: false,
        error: "Ungültige Anfrage.",
      },
      {
        status: 400,
      },
    );
  }

  const result = await deleteAdminAttachment(
    auth.adminClient,
    orderId,
    attachmentId,
  );

  if (!result.ok) {
    return NextResponse.json(
      {
        success: false,
        error: result.error,
      },
      {
        status: result.status,
      },
    );
  }

  const { error: markError } = await auth.adminClient.rpc(
    "demo_mark_deleted_admin_upload",
    {
      p_attachment_id: attachmentId,
      p_session_id: auth.session.id,
    },
  );
  if (markError) {
    console.error(
      "Deleted upload reservation accounting failed:",
      markError.code,
    );
    return NextResponse.json(
      {
        success: false,
        error:
          "Datei gelöscht, Speicher-Kontingent konnte nicht aktualisiert werden.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    success: true,
    deletedAttachmentId: result.deletedAttachmentId,
    attachmentType: result.attachmentType,
    imageCount: result.imageCount,
  });
}
