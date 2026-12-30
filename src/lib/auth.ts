import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";

export const SESSION_COOKIE = "aml_cms_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

// Precomputed dummy scrypt hash used when a login email does not exist so response time stays uniform.
const DUMMY_HASH = `scrypt$0123456789abcdef0123456789abcdef$${"0".repeat(128)}`;

function getSessionSecret(): string {
  const secret = process.env.CMS_SESSION_SECRET;
  if (process.env.NODE_ENV === "production" && (!secret || secret.length < 32)) {
    throw new Error("CMS_SESSION_SECRET must be set to at least 32 characters in production.");
  }
  return secret || "dev-only-fallback-secret-change-before-production";
}

// ============================================================================
// Password hashing (scrypt + timingSafeEqual — zero native build issues)
// ============================================================================

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

/** Runs an equivalent scrypt check so unknown emails take the same time as wrong passwords. */
export function dummyPasswordCheck(password: string): void {
  verifyPassword(password, DUMMY_HASH);
}

// ============================================================================
// Token hashing & Session Management (MySQL-backed, instantly revocable)
// ============================================================================

function hashToken(rawToken: string): string {
  return crypto.createHmac("sha256", getSessionSecret()).update(rawToken).digest("hex");
}

export async function createSession(
  userId: number,
  meta?: { ipAddress?: string; userAgent?: string }
): Promise<void> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.cmsSession.create({
    data: {
      id: tokenHash,
      userId,
      ipAddress: meta?.ipAddress?.slice(0, 64) ?? null,
      userAgent: meta?.userAgent?.slice(0, 255) ?? null,
      expiresAt,
    },
  });

  await prisma.cmsUser.update({
    where: { id: userId },
    data: { lastLoginAt: new Date() },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export type AdminUser = {
  id: number;
  email: string;
  name: string;
  role: string;
  permissions: string[] | null;
};

export async function getAdminSession(): Promise<AdminUser | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE)?.value;
    if (!rawToken) return null;

    const tokenHash = hashToken(rawToken);
    const session = await prisma.cmsSession.findUnique({
      where: { id: tokenHash },
      include: { user: true },
    });

    if (!session) return null;
    if (session.expiresAt < new Date() || !session.user.isActive) {
      await prisma.cmsSession.delete({ where: { id: tokenHash } }).catch(() => {});
      return null;
    }

    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
      permissions: Array.isArray(session.user.permissions)
        ? session.user.permissions.filter((x): x is string => typeof x === "string")
        : null,
    };
  } catch {
    return null;
  }
}

export async function requireAdminPage(): Promise<AdminUser> {
  const user = await getAdminSession();
  if (!user) {
    redirect("/admin/login");
  }
  return user;
}

export async function requireAdminApi(): Promise<AdminUser | null> {
  return getAdminSession();
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE)?.value;
  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    await prisma.cmsSession.delete({ where: { id: tokenHash } }).catch(() => {});
  }
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/** Revokes all other sessions for a user (called after password change). */
export async function revokeOtherSessions(userId: number): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE)?.value;
  const currentHash = rawToken ? hashToken(rawToken) : undefined;
  await prisma.cmsSession.deleteMany({
    where: {
      userId,
      ...(currentHash ? { id: { not: currentHash } } : {}),
    },
  });
}

// ============================================================================
// Login Rate Limiter (sliding window per IP + per email, with auto-pruning)
// ============================================================================

const attempts = new Map<string, number[]>();
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 10;

function pruneAttempts(now: number) {
  if (attempts.size < 200) return;
  for (const [k, list] of attempts.entries()) {
    const fresh = list.filter((t) => now - t < WINDOW_MS);
    if (fresh.length === 0) attempts.delete(k);
    else attempts.set(k, fresh);
  }
}

export function checkLoginRateLimit(keys: string[]): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  pruneAttempts(now);
  for (const key of keys) {
    const recent = (attempts.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
    if (recent.length === 0) attempts.delete(key);
    else attempts.set(key, recent);
    if (recent.length >= MAX_ATTEMPTS) {
      const retryAfterSec = Math.ceil((WINDOW_MS - (now - recent[0])) / 1000);
      return { allowed: false, retryAfterSec };
    }
  }
  return { allowed: true };
}

export function recordFailedLogin(keys: string[]): void {
  const now = Date.now();
  for (const key of keys) {
    const recent = (attempts.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
    recent.push(now);
    attempts.set(key, recent);
  }
}

export function clearFailedLogins(keys: string[]): void {
  for (const key of keys) {
    attempts.delete(key);
  }
}
