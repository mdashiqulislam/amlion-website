import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const user = await requireAdminApi();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ user });
}
