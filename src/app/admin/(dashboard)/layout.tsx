import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import "../admin.css";

export const metadata: Metadata = {
  title: "CMS Admin | AML Consumer Care Ltd",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdminPage();
  return <div className="cms-root">{children}</div>;
}
