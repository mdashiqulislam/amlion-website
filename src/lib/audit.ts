import type { NextRequest } from "next/server";
import type { AdminUser } from "./auth";
import { prisma } from "./prisma";

export type AuditAction =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "LOGOUT"
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "UPLOAD"
  | "PROFILE_UPDATE"
  | "PASSWORD_CHANGE"
  | "CV_DOWNLOAD";

const SENSITIVE_KEYS = new Set(["password", "passwordHash", "newPassword", "currentPassword", "token"]);

function sanitize(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.map(sanitize);
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(k)) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = sanitize(v);
      }
    }
    return out;
  }
  return value;
}

export function getRequestMeta(req: Request | NextRequest): { ipAddress: string; userAgent: string } {
  const headers = req.headers;
  const ipAddress =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "127.0.0.1";
  const userAgent = (headers.get("user-agent") || "unknown").slice(0, 255);
  return { ipAddress: ipAddress.slice(0, 64), userAgent };
}

export async function logAuditEvent(params: {
  actor?: Partial<AdminUser> | null;
  action: AuditAction;
  resource: string;
  entityId?: string | number | null;
  summary: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  before?: unknown;
  after?: unknown;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.actor?.id ?? null,
        userEmail: params.actor?.email ?? null,
        userName: params.actor?.name ?? null,
        userRole: params.actor?.role ?? null,
        action: params.action,
        resource: params.resource,
        entityId: params.entityId !== undefined && params.entityId !== null ? String(params.entityId) : null,
        summary: params.summary.slice(0, 500),
        ipAddress: params.ipAddress?.slice(0, 64) ?? null,
        userAgent: params.userAgent?.slice(0, 255) ?? null,
        before: params.before !== undefined ? (sanitize(params.before) as object) : undefined,
        after: params.after !== undefined ? (sanitize(params.after) as object) : undefined,
      },
    });
  } catch (err) {
    console.error("Audit log write failed:", err);
  }
}
