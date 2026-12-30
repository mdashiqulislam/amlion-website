import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { savePrivateCv } from "@/lib/uploads";

const ApplySchema = z.object({
  name: z.string().trim().min(1, "Enter your full name.").max(160),
  phone: z.string().trim().min(10, "Enter a valid phone or WhatsApp number.").max(60),
  email: z.string().trim().email("Enter a valid email address.").max(191),
  note: z.string().trim().max(4000).optional(),
  roleTitle: z.string().trim().min(1).max(200),
  jobId: z.number().int().positive().nullable().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const cvFile = form.get("cv");
    if (!(cvFile instanceof File)) {
      return NextResponse.json({ error: "Add your CV as a PDF or Word file." }, { status: 400 });
    }

    const rawJobId = form.get("jobId");
    const parsedJobId = rawJobId ? Number(rawJobId) : null;

    const parsed = ApplySchema.safeParse({
      name: String(form.get("name") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
      note: String(form.get("note") ?? "") || undefined,
      roleTitle: String(form.get("roleTitle") ?? "General application"),
      jobId: parsedJobId && Number.isInteger(parsedJobId) ? parsedJobId : null,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your application details." },
        { status: 400 }
      );
    }

    const savedCv = await savePrivateCv(cvFile);

    const application = await prisma.jobApplication.create({
      data: {
        jobId: parsed.data.jobId ?? null,
        roleTitle: parsed.data.roleTitle,
        fullName: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email,
        cvStoredPath: savedCv.storedPath,
        cvFilename: savedCv.filename,
        cvMimeType: savedCv.mimeType,
        cvSizeBytes: savedCv.sizeBytes,
        note: parsed.data.note ?? null,
        status: "new",
      },
    });

    return NextResponse.json({ ok: true, id: application.id }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not submit your application.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
