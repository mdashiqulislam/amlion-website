import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { getRequestMeta, logAuditEvent } from "@/lib/audit";
import { hashPassword, requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ALL_MENU_KEYS, CMS_ROLES, ROLE_PRESETS } from "@/lib/rbac";

const VALID_MENU_SET = new Set<string>(ALL_MENU_KEYS);

const PermissionsSchema = z
  .array(z.string())
  .transform((arr) => [...new Set(arr.filter((k) => VALID_MENU_SET.has(k)))]);

const CreateUserSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(191),
  name: z.string().trim().min(1, "Name is required.").max(120),
  role: z.enum(CMS_ROLES).default("editor"),
  permissions: PermissionsSchema.optional(),
  password: z.string().min(8, "Password must be at least 8 characters.").max(200),
  isActive: z.boolean().default(true),
});

const UpdateUserSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(1, "Name is required.").max(120),
  role: z.enum(CMS_ROLES),
  permissions: PermissionsSchema.optional(),
  isActive: z.boolean(),
  newPassword: z.string().max(200).optional(),
});

const USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  permissions: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
} as const;

async function requireSuperAdmin() {
  const user = await requireAdminApi();
  if (!user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (user.role !== "admin") {
    return { error: NextResponse.json({ error: "Forbidden: Admin role required." }, { status: 403 }) };
  }
  return { user };
}

export async function GET() {
  const auth = await requireSuperAdmin();
  if ("error" in auth) return auth.error;

  const items = await prisma.cmsUser.findMany({
    select: USER_SELECT,
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = await requireSuperAdmin();
  if ("error" in auth) return auth.error;

  const body = await req.json().catch(() => null);
  const parsed = CreateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const exists = await prisma.cmsUser.findUnique({ where: { email } });
  if (exists) {
    return NextResponse.json({ error: "A user with this email already exists." }, { status: 409 });
  }

  const perms =
    parsed.data.role === "admin"
      ? [...ALL_MENU_KEYS]
      : (parsed.data.permissions ?? ROLE_PRESETS[parsed.data.role]);

  const item = await prisma.cmsUser.create({
    data: {
      email,
      name: parsed.data.name,
      role: parsed.data.role,
      permissions: perms,
      passwordHash: hashPassword(parsed.data.password),
      isActive: parsed.data.isActive,
    },
    select: USER_SELECT,
  });

  await logAuditEvent({
    actor: auth.user,
    action: "CREATE",
    resource: "users",
    entityId: item.id,
    summary: `Created user ${item.email} (${item.role})`,
    after: item,
    ...getRequestMeta(req),
  });

  return NextResponse.json({ item }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const auth = await requireSuperAdmin();
  if ("error" in auth) return auth.error;

  const body = await req.json().catch(() => null);
  const parsed = UpdateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input." }, { status: 400 });
  }

  const { id, name, role, permissions, isActive, newPassword } = parsed.data;

  if (id === auth.user.id && (!isActive || role !== "admin")) {
    return NextResponse.json(
      { error: "You cannot deactivate your own account or remove your own admin role." },
      { status: 400 }
    );
  }

  const target = await prisma.cmsUser.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (target.role === "admin" && target.isActive && (role !== "admin" || !isActive)) {
    const activeAdmins = await prisma.cmsUser.count({ where: { role: "admin", isActive: true } });
    if (activeAdmins <= 1) {
      return NextResponse.json({ error: "Cannot demote or deactivate the last active admin." }, { status: 400 });
    }
  }

  const resolvedPerms =
    role === "admin" ? [...ALL_MENU_KEYS] : (permissions ?? ROLE_PRESETS[role]);

  const data: {
    name: string;
    role: string;
    permissions: string[];
    isActive: boolean;
    passwordHash?: string;
  } = {
    name,
    role,
    permissions: resolvedPerms,
    isActive,
  };

  let revokeAll = !isActive;
  if (newPassword && newPassword.trim().length > 0) {
    if (newPassword.length < 8) {
      return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
    }
    data.passwordHash = hashPassword(newPassword);
    revokeAll = true;
  }

  const item = await prisma.cmsUser.update({
    where: { id },
    data,
    select: USER_SELECT,
  });

  if (revokeAll) {
    await prisma.cmsSession.deleteMany({ where: { userId: id } });
  }

  await logAuditEvent({
    actor: auth.user,
    action: data.passwordHash ? "PASSWORD_CHANGE" : "UPDATE",
    resource: "users",
    entityId: item.id,
    summary: data.passwordHash
      ? `Updated user ${item.email} (${item.role}) and reset password`
      : `Updated user ${item.email} (${item.role}, active=${item.isActive})`,
    before: { name: target.name, role: target.role, permissions: target.permissions, isActive: target.isActive },
    after: item,
    ...getRequestMeta(req),
  });

  return NextResponse.json({ item });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireSuperAdmin();
  if ("error" in auth) return auth.error;

  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Missing user id." }, { status: 400 });
  }

  if (id === auth.user.id) {
    return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });
  }

  const target = await prisma.cmsUser.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (target.role === "admin" && target.isActive) {
    const activeAdmins = await prisma.cmsUser.count({ where: { role: "admin", isActive: true } });
    if (activeAdmins <= 1) {
      return NextResponse.json({ error: "Cannot delete the last active admin." }, { status: 400 });
    }
  }

  await prisma.cmsUser.delete({ where: { id } });
  await logAuditEvent({
    actor: auth.user,
    action: "DELETE",
    resource: "users",
    entityId: id,
    summary: `Deleted user ${target.email} (${target.role})`,
    before: { email: target.email, name: target.name, role: target.role },
    ...getRequestMeta(req),
  });
  return NextResponse.json({ ok: true });
}
