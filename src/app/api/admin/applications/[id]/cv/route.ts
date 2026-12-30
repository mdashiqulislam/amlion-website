import fs from "fs/promises";
import { NextResponse } from "next/server";
import { getRequestMeta, logAuditEvent } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canDownloadCv } from "@/lib/rbac";
import { resolvePrivateCvPath } from "@/lib/uploads";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canDownloadCv(admin)) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }

  const { id } = await params;
  const appId = Number(id);
  if (!Number.isInteger(appId) || appId <= 0) {
    return NextResponse.json({ error: "Invalid application ID." }, { status: 400 });
  }

  const application = await prisma.jobApplication.findUnique({ where: { id: appId } });
  if (!application) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  try {
    const fullPath = resolvePrivateCvPath(application.cvStoredPath);
    const buffer = await fs.readFile(fullPath);
    const safeDownloadName = application.cvFilename.replace(/["\\\r\n]/g, "_");

    await logAuditEvent({
      actor: admin,
      action: "CV_DOWNLOAD",
      resource: "applications",
      entityId: application.id,
      summary: `Downloaded CV "${application.cvFilename}" for ${application.fullName}`,
      ...getRequestMeta(req),
    });

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": application.cvMimeType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${safeDownloadName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "CV file not found on server." }, { status: 404 });
  }
}
