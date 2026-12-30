import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { getRequestMeta, logAuditEvent } from "@/lib/audit";
import { hashPassword, requireAdminApi, revokeOtherSessions, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
});

export async function PUT(req: NextRequest) {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input." }, { status: 400 });
  }

  const { name, currentPassword, newPassword } = parsed.data;
  const updateData: { name: string; passwordHash?: string } = { name };

  if (newPassword && newPassword.length > 0) {
    if (newPassword.length < 8) {
      return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
    }
    if (!currentPassword) {
      return NextResponse.json({ error: "Enter your current password to set a new one." }, { status: 400 });
    }
    const dbUser = await prisma.cmsUser.findUnique({ where: { id: admin.id } });
    if (!dbUser || !verifyPassword(currentPassword, dbUser.passwordHash)) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }
    updateData.passwordHash = hashPassword(newPassword);
  }

  const updated = await prisma.cmsUser.update({
    where: { id: admin.id },
    data: updateData,
    select: { id: true, email: true, name: true, role: true },
  });

  if (updateData.passwordHash) {
    await revokeOtherSessions(admin.id);
  }

  await logAuditEvent({
    actor: admin,
    action: updateData.passwordHash ? "PASSWORD_CHANGE" : "PROFILE_UPDATE",
    resource: "profile",
    entityId: admin.id,
    summary: updateData.passwordHash
      ? `Updated profile and changed password (${admin.email})`
      : `Updated profile display name to "${updated.name}"`,
    ...getRequestMeta(req),
  });

  return NextResponse.json({ ok: true, user: updated });
}
