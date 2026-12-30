import { notFound, redirect } from "next/navigation";
import { getAdminStats, isAdminSection } from "@/lib/admin-stats";
import { requireAdminPage } from "@/lib/auth";
import { canAccessResource } from "@/lib/rbac";
import { AdminShell } from "../AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!isAdminSection(section)) {
    notFound();
  }
  const user = await requireAdminPage();
  if (!canAccessResource(user, section, "GET")) {
    redirect("/admin");
  }
  const stats = await getAdminStats();
  return <AdminShell user={user} stats={stats} activeTab={section} />;
}
