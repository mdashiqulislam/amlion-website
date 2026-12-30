import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getRequestMeta, logAuditEvent } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canUploadMedia } from "@/lib/rbac";
import { savePublicImage } from "@/lib/uploads";

export async function POST(req: NextRequest) {
  const admin = await requireAdminApi();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canUploadMedia(admin)) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    const alt = String(form.get("alt") ?? "").slice(0, 250);
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const saved = await savePublicImage(file);
    const asset = await prisma.mediaAsset.create({
      data: {
        url: saved.url,
        filename: saved.filename,
        alt,
        mimeType: saved.mimeType,
        sizeBytes: saved.sizeBytes,
      },
    });

    await logAuditEvent({
      actor: admin,
      action: "UPLOAD",
      resource: "media",
      entityId: asset.id,
      summary: `Uploaded image ${asset.filename} -> ${asset.url}`,
      after: { url: asset.url, mimeType: asset.mimeType, sizeBytes: asset.sizeBytes },
      ...getRequestMeta(req),
    });

    return NextResponse.json({ asset });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
