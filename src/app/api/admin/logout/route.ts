import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getRequestMeta, logAuditEvent } from "@/lib/audit";
import { destroySession, getAdminSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const actor = await getAdminSession();
  const meta = getRequestMeta(req);
  await destroySession();
  if (actor) {
    await logAuditEvent({
      actor,
      action: "LOGOUT",
      resource: "auth",
      entityId: actor.id,
      summary: `Signed out (${actor.email})`,
      ...meta,
    });
  }
  return NextResponse.json({ ok: true });
}
