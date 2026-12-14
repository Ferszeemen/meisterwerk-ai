import "server-only";

import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireDemoSession } from "@/lib/server/demo/require-session";

type AdminApiAuthResult =
  | {
      ok: true;
      session: Extract<
        Awaited<ReturnType<typeof requireDemoSession>>,
        { ok: true }
      >["session"];
      adminClient: ReturnType<typeof createAdminClient>;
    }
  | { ok: false; response: NextResponse };

export async function authorizeAdminApi(
  request: Request,
): Promise<AdminApiAuthResult> {
  const result = await requireDemoSession(request);
  if (!result.ok) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Demo-Sitzung ist nicht aktiv.", reason: result.reason },
        { status: result.status },
      ),
    };
  }
  return {
    ok: true,
    session: result.session,
    adminClient: createAdminClient(),
  };
}
