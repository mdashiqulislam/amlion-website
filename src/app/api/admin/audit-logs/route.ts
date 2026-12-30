import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const admin = await requireAdminApi();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admin role required." }, { status: 403 });
  }

  const action = req.nextUrl.searchParams.get("action") || undefined;
  const resource = req.nextUrl.searchParams.get("resource") || undefined;

  const items = await prisma.auditLog.findMany({
    where: {
      ...(action ? { action } : {}),
      ...(resource ? { resource } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 250,
  });

  return NextResponse.json({ items });
}
