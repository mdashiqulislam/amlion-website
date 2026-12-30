import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { getRequestMeta, logAuditEvent } from "@/lib/audit";
import {
  checkLoginRateLimit,
  clearFailedLogins,
  createSession,
  dummyPasswordCheck,
  recordFailedLogin,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const LoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(200),
});

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(req: NextRequest) {
  const meta = getRequestMeta(req);
  const ip = meta.ipAddress;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email and password." }, { status: 400 });
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const rateKeys = [`ip:${ip}`, `email:${normalizedEmail}`];
  const limit = checkLoginRateLimit(rateKeys);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Try again in ${limit.retryAfterSec} seconds.` },
      { status: 429 }
    );
  }

  const user = await prisma.cmsUser.findUnique({ where: { email: normalizedEmail } });
  const valid = user && user.isActive ? verifyPassword(parsed.data.password, user.passwordHash) : (dummyPasswordCheck(parsed.data.password), false);

  if (!user || !valid) {
    recordFailedLogin(rateKeys);
    await logAuditEvent({
      actor: { email: normalizedEmail },
      action: "LOGIN_FAILED",
      resource: "auth",
      summary: `Failed login attempt for ${normalizedEmail}`,
      ...meta,
    });
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  clearFailedLogins(rateKeys);
  await createSession(user.id, meta);
  await logAuditEvent({
    actor: { id: user.id, email: user.email, name: user.name, role: user.role },
    action: "LOGIN_SUCCESS",
    resource: "auth",
    entityId: user.id,
    summary: `Signed in as ${user.email}`,
    ...meta,
  });

  return NextResponse.json({
    ok: true,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
}
