import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const ContactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(160),
  topic: z.string().trim().min(1).max(160),
  message: z.string().trim().max(4000).default(""),
  contact: z.string().trim().min(3, "Contact info is required").max(200),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please add your name and a phone number or email so we can reply." },
      { status: 400 }
    );
  }

  try {
    const inquiry = await prisma.contactInquiry.create({
      data: {
        name: parsed.data.name,
        topic: parsed.data.topic,
        message: parsed.data.message,
        contactInfo: parsed.data.contact,
        status: "new",
      },
    });
    return NextResponse.json({ ok: true, id: inquiry.id }, { status: 201 });
  } catch (err) {
    console.error("Contact inquiry save failed:", err);
    return NextResponse.json(
      { error: "Could not save your question right now. Please try again shortly." },
      { status: 500 }
    );
  }
}
