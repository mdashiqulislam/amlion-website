import { requireAdminPage } from "@/lib/auth";
import { getAdminStats } from "@/lib/admin-stats";
import { AdminShell } from "./AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [user, stats] = await Promise.all([requireAdminPage(), getAdminStats()]);
  return <AdminShell user={user} stats={stats} activeTab="overview" />;
}
