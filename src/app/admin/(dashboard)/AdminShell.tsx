"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AdminTabKey } from "@/lib/admin-stats";
import type { AdminUser } from "@/lib/auth";
import { ALL_MENU_KEYS, canAccessResource, CMS_ROLES, MENU_PERMISSIONS, ROLE_META, ROLE_PRESETS, resolveEffectivePermissions } from "@/lib/rbac";
import type { CmsRole } from "@/lib/rbac";

type TabKey = AdminTabKey;

function tabHref(key: TabKey): string {
  return key === "overview" ? "/admin" : `/admin/${key}`;
}

type Stats = {
  products: number;
  news: number;
  jobs: number;
  team: number;
  slides: number;
  newInquiries: number;
  newApplications: number;
  users: number;
  seoPages: number;
  auditLogs: number;
};

type Rec = Record<string, unknown>;

const NAV_GROUPS: { label: string; items: { key: TabKey; title: string; badge?: keyof Stats }[] }[] = [
  {
    label: "Dashboard",
    items: [{ key: "overview", title: "Overview" }],
  },
  {
    label: "Content",
    items: [
      { key: "hero-slides", title: "Hero Slides" },
      { key: "products", title: "Products" },
      { key: "categories", title: "Categories" },
      { key: "news", title: "News & Events" },
      { key: "jobs", title: "Jobs & Careers" },
      { key: "team", title: "Team Members" },
    ],
  },
  {
    label: "Site & Sections",
    items: [
      { key: "certifications", title: "Certifications" },
      { key: "genuine-checks", title: "Genuine Checks" },
      { key: "faqs", title: "FAQs" },
      { key: "countries", title: "Export Countries" },
      { key: "sections", title: "Page Sections" },
      { key: "seo", title: "SEO Optimization" },
      { key: "settings", title: "Site Settings" },
    ],
  },
  {
    label: "Inbox",
    items: [
      { key: "inquiries", title: "Contact Inquiries", badge: "newInquiries" },
      { key: "applications", title: "Job Applications", badge: "newApplications" },
    ],
  },
  {
    label: "Administration",
    items: [
      { key: "users", title: "Users & Roles" },
      { key: "audit-logs", title: "Audit Logs" },
    ],
  },
];

function linesToArray(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function arrayToLines(arr: unknown): string {
  return Array.isArray(arr) ? arr.map(String).join("\n") : "";
}

export function AdminShell({
  user: initialUser,
  stats,
  activeTab,
}: {
  user: AdminUser;
  stats: Stats;
  activeTab: TabKey;
}) {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser>(initialUser);
  const tab = activeTab;
  const [search, setSearch] = useState("");
  const [auditActionFilter, setAuditActionFilter] = useState("");
  const [items, setItems] = useState<Rec[]>([]);
  const [categories, setCategories] = useState<Rec[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [editing, setEditing] = useState<Rec | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Top-right profile dropdown & modal + mobile sidebar drawer
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState(initialUser.name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showUserPw, setShowUserPw] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const saveProfile = async () => {
    if (profileSaving) return;
    setProfileSaving(true);
    setProfileError(null);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profileName,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setProfileError(data.error || "Could not update profile.");
      } else {
        setUser(data.user);
        setCurrentPassword("");
        setNewPassword("");
        setProfileOpen(false);
        setNotice({ kind: "ok", text: "Profile updated." });
      }
    } catch {
      setProfileError("Network error. Please try again.");
    } finally {
      setProfileSaving(false);
    }
  };

  const initials = (user.name || user.email)
    .split(/\s+/)
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const apiEndpoint = (resource: TabKey) => {
    if (resource === "users") return "/api/admin/users";
    if (resource === "audit-logs") return "/api/admin/audit-logs";
    return `/api/admin/resource/${resource}`;
  };

  const loadResource = useCallback(async (resource: TabKey) => {
    if (resource === "overview") return;
    setLoading(true);
    setNotice(null);
    try {
      const res = await fetch(apiEndpoint(resource), { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setItems(data.items ?? []);
      if (data.categories) setCategories(data.categories);
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Load failed" });
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadResource(tab);
  }, [tab, loadResource]);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const uploadImage = async (file: File, fieldKey: string) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setEditing((cur) => (cur ? { ...cur, [fieldKey]: data.asset.url } : cur));
      setNotice({ kind: "ok", text: `Uploaded ${data.asset.url}` });
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Upload failed" });
    } finally {
      setUploading(false);
    }
  };

  const openCreate = () => {
    setIsNew(true);
    const defaults: Partial<Record<TabKey, Rec>> = {
      "hero-slides": { imageUrl: "/hero/banner-main-hd.webp", alt: "", bgColor: "#0B4A1C", isMainCopy: false, sortOrder: items.length, isActive: true },
      categories: { name: "", slug: "", sortOrder: items.length, isActive: true },
      products: { slug: "", name: "", categoryId: Number(categories[0]?.id ?? 1), brand: "Ziya", variant: "", size: "", imageUrl: "", detailsText: "", isFeatured: false, sortOrder: items.length, isActive: true },
      news: { slug: "", kind: "News", whenLabel: "Coming soon", title: "", summary: "", coverImage: "/news/arrival.webp", coverAlt: "", coverPos: "50% 50%", author: "AML Consumer Care Ltd", tagsText: "", bodyJson: "[]", isLinked: true, status: "published", sortOrder: items.length },
      jobs: { slug: "", title: "", department: "Sales", location: "All Over Bangladesh", employmentType: "Full-time", workMode: "Field-based", experience: "", salary: "Negotiable", education: "", postedLabel: "", deadline: "", summary: "", about: "", respText: "", reqText: "", isActive: true, sortOrder: items.length },
      team: { name: "", role: "", photoUrl: "", sortOrder: items.length, isActive: true },
      certifications: { title: "", plainText: "", note: "", logoUrl: "/certs/iso.png", width: 353, height: 352, isFeatured: false, sortOrder: items.length, isActive: true },
      "genuine-checks": { title: "", text: "", spotX: "", spotY: "", spotZoom: "", sortOrder: items.length, isActive: true },
      faqs: { question: "", answer: "", sortOrder: items.length, isActive: true },
      countries: { name: "", isoCode: "", lat: 0, lon: 0, sortOrder: items.length, isActive: true },
      seo: { routePath: "/", pageName: "", title: "", description: "", keywords: "", ogTitle: "", ogDescription: "", ogImage: "/opengraph-image.jpg", canonicalUrl: "", robots: "index, follow", jsonLdText: "" },
      users: { email: "", name: "", role: "editor", permissions: [...ROLE_PRESETS.editor], password: "", isActive: true },
    };
    setShowUserPw(false);
    setEditing(defaults[tab] ?? {});
  };

  const openEdit = (item: Rec) => {
    setIsNew(false);
    const copy: Rec = { ...item };
    if (tab === "products") copy.detailsText = arrayToLines(item.details);
    if (tab === "news") {
      copy.tagsText = arrayToLines(item.tags);
      copy.bodyJson = JSON.stringify(item.bodyBlocks ?? [], null, 2);
    }
    if (tab === "jobs") {
      copy.respText = arrayToLines(item.responsibilities);
      copy.reqText = arrayToLines(item.requirements);
    }
    if (tab === "sections") copy.contentJson = JSON.stringify(item.content ?? {}, null, 2);
    if (tab === "settings") copy.valueJson = JSON.stringify(item.value ?? {}, null, 2);
    if (tab === "seo") copy.jsonLdText = item.jsonLd ? JSON.stringify(item.jsonLd, null, 2) : "";
    if (tab === "users") {
      copy.permissions = resolveEffectivePermissions({
        role: String(item.role ?? "editor"),
        permissions: Array.isArray(item.permissions) ? (item.permissions as string[]) : null,
      }).filter((k) => k !== "users");
      copy.newPassword = "";
      setShowUserPw(false);
    }
    setEditing(copy);
  };

  const saveEdit = async () => {
    if (!editing || saving) return;
    setSaving(true);
    setNotice(null);
    try {
      const payload: Rec = { ...editing };
      if (tab === "products") payload.details = linesToArray(String(editing.detailsText ?? ""));
      if (tab === "news") {
        payload.tags = linesToArray(String(editing.tagsText ?? ""));
        payload.bodyBlocks = JSON.parse(String(editing.bodyJson || "[]"));
      }
      if (tab === "jobs") {
        payload.responsibilities = linesToArray(String(editing.respText ?? ""));
        payload.requirements = linesToArray(String(editing.reqText ?? ""));
      }
      if (tab === "sections") payload.content = JSON.parse(String(editing.contentJson || "{}"));
      if (tab === "settings") payload.value = JSON.parse(String(editing.valueJson || "{}"));
      if (tab === "seo") {
        const rawLd = String(editing.jsonLdText ?? "").trim();
        payload.jsonLd = rawLd ? JSON.parse(rawLd) : null;
      }

      const res = await fetch(apiEndpoint(tab), {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      setEditing(null);
      setNotice({ kind: "ok", text: tab === "users" ? "User saved." : "Saved and published to the live site." });
      await loadResource(tab);
      router.refresh();
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Save failed" });
    } finally {
      setSaving(false);
    }
  };

  const removeItem = async (id: number) => {
    if (!confirm("Delete this record permanently?")) return;
    try {
      const res = await fetch(`${apiEndpoint(tab)}?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      setNotice({ kind: "ok", text: "Deleted." });
      await loadResource(tab);
      router.refresh();
    } catch (err) {
      setNotice({ kind: "err", text: err instanceof Error ? err.message : "Delete failed" });
    }
  };

  const canCreate = !["overview", "sections", "settings", "inquiries", "applications", "audit-logs"].includes(tab) && canAccessResource(user, tab, "POST");
  const canEdit = tab !== "audit-logs" && canAccessResource(user, tab, "PUT");
  const canDelete = !["overview", "sections", "settings", "audit-logs"].includes(tab) && canAccessResource(user, tab, "DELETE");

  const setField = (key: string, value: unknown) => setEditing((cur) => (cur ? { ...cur, [key]: value } : cur));

  const ImageInput = ({ field, label }: { field: string; label: string }) => (
    <div className="cms-field">
      <label>{label}</label>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={String(editing?.[field] ?? "")} onChange={(e) => setField(field, e.target.value)} placeholder="/uploads/... or /products/..." />
        <label className="cms-btn cms-btn-ghost" style={{ whiteSpace: "nowrap" }}>
          {uploading ? "Uploading..." : "Upload"}
          <input
            type="file"
            accept="image/webp,image/png,image/jpeg"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadImage(f, field);
            }}
          />
        </label>
      </div>
    </div>
  );

  const tabTitle = NAV_GROUPS.flatMap((g) => g.items).find((i) => i.key === tab)?.title ?? "Overview";

  const filteredItems = items.filter((item) => {
    if (tab === "audit-logs" && auditActionFilter && String(item.action) !== auditActionFilter) {
      return false;
    }
    if (!search.trim()) return true;
    return JSON.stringify(item).toLowerCase().includes(search.trim().toLowerCase());
  });

  return (
    <div className="cms-shell">
      {sidebarOpen && <div className="cms-side-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />}
      <aside className={`cms-side${sidebarOpen ? " open" : ""}`} aria-label="CMS navigation">
        <div className="cms-brand">
          <div className="cms-brand-mark">AML</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong>AML CMS</strong>
            <span>Content Manager</span>
          </div>
          <button
            type="button"
            className="cms-side-close"
            aria-label="Close navigation menu"
            onClick={() => setSidebarOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {NAV_GROUPS.map((g) => {
          const allowed = g.items.filter((item) => canAccessResource(user, item.key, "GET"));
          if (allowed.length === 0) return null;
          return (
            <div key={g.label} className="cms-nav-group">
              <div className="cms-nav-label">{g.label}</div>
              {allowed.map((item) => (
                <Link
                  key={item.key}
                  href={tabHref(item.key)}
                  className={`cms-nav-btn${tab === item.key ? " active" : ""}`}
                  onClick={() => { setSearch(""); setSidebarOpen(false); }}
                >
                  <span>{item.title}</span>
                  {item.badge && stats[item.badge] > 0 && <span className="cms-badge">{stats[item.badge]}</span>}
                </Link>
              ))}
            </div>
          );
        })}
      </aside>

      <div className="cms-content">
        <header className="cms-header">
          <div className="cms-header-left">
            <button
              type="button"
              className="cms-burger"
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((o) => !o)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <span className="cms-crumb">AML CMS</span>
            <span className="cms-crumb-sep">/</span>
            <span className="cms-crumb-current">{tabTitle}</span>
          </div>

          <div className="cms-header-right">
            <Link href="/" className="cms-live-link" target="_blank">
              <span>View Live Site</span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </Link>

            <div className="cms-profile" ref={menuRef}>
              <button
                type="button"
                className="cms-profile-btn"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="cms-avatar">{initials}</span>
                <span className="cms-profile-meta">
                  <strong>{user.name}</strong>
                  <small>{user.role}</small>
                </span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {menuOpen && (
                <div className="cms-profile-menu" role="menu">
                  <div className="cms-profile-head">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                  <button
                    type="button"
                    className="cms-menu-item"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setProfileName(user.name);
                      setProfileError(null);
                      setProfileOpen(true);
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <span>Profile &amp; Password</span>
                  </button>
                  <button
                    type="button"
                    className="cms-menu-item danger"
                    role="menuitem"
                    onClick={logout}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="cms-main">
          <div className="cms-top">
            <h1>{tabTitle}</h1>
            <div className="cms-top-tools">
              {tab === "audit-logs" && (
                <select
                  className="cms-search"
                  style={{ width: 190 }}
                  value={auditActionFilter}
                  onChange={(e) => setAuditActionFilter(e.target.value)}
                  aria-label="Filter by action"
                >
                  <option value="">All actions</option>
                  <option value="LOGIN_SUCCESS">Login Success</option>
                  <option value="LOGIN_FAILED">Login Failed</option>
                  <option value="LOGOUT">Logout</option>
                  <option value="CREATE">Create</option>
                  <option value="UPDATE">Update</option>
                  <option value="DELETE">Delete</option>
                  <option value="UPLOAD">Upload</option>
                  <option value="PASSWORD_CHANGE">Password Change</option>
                  <option value="CV_DOWNLOAD">CV Download</option>
                </select>
              )}
              {tab !== "overview" && (
                <input
                  type="search"
                  className="cms-search"
                  placeholder={tab === "audit-logs" ? "Search IP, user, resource..." : `Search ${tabTitle.toLowerCase()}...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              )}
              {canCreate && (
                <button type="button" className="cms-btn cms-btn-primary" onClick={openCreate}>
                  + Add New
                </button>
              )}
            </div>
          </div>

        {notice && <div className={`cms-alert ${notice.kind}`}>{notice.text}</div>}

        {tab === "overview" ? (
          <div className="cms-cards">
            {canAccessResource(user, "hero-slides", "GET") && <Link href="/admin/hero-slides" className="cms-stat"><small>Hero Slides</small><strong>{stats.slides}</strong></Link>}
            {canAccessResource(user, "products", "GET") && <Link href="/admin/products" className="cms-stat"><small>Products</small><strong>{stats.products}</strong></Link>}
            {canAccessResource(user, "news", "GET") && <Link href="/admin/news" className="cms-stat"><small>News &amp; Events</small><strong>{stats.news}</strong></Link>}
            {canAccessResource(user, "jobs", "GET") && <Link href="/admin/jobs" className="cms-stat"><small>Open Roles</small><strong>{stats.jobs}</strong></Link>}
            {canAccessResource(user, "team", "GET") && <Link href="/admin/team" className="cms-stat"><small>Team Members</small><strong>{stats.team}</strong></Link>}
            {canAccessResource(user, "inquiries", "GET") && <Link href="/admin/inquiries" className="cms-stat"><small>New Inquiries</small><strong>{stats.newInquiries}</strong></Link>}
            {canAccessResource(user, "applications", "GET") && <Link href="/admin/applications" className="cms-stat"><small>New Applications</small><strong>{stats.newApplications}</strong></Link>}
            {canAccessResource(user, "seo", "GET") && <Link href="/admin/seo" className="cms-stat"><small>SEO Pages</small><strong>{stats.seoPages}</strong></Link>}
            {canAccessResource(user, "users", "GET") && <Link href="/admin/users" className="cms-stat"><small>CMS Users</small><strong>{stats.users}</strong></Link>}
            {canAccessResource(user, "audit-logs", "GET") && <Link href="/admin/audit-logs" className="cms-stat"><small>Audit Events</small><strong>{stats.auditLogs}</strong></Link>}
          </div>
        ) : tab === "audit-logs" ? (
          <div className="cms-panel">
            {loading ? (
              <div style={{ padding: 24, color: "#64748b" }}>Loading audit logs...</div>
            ) : filteredItems.length === 0 ? (
              <div style={{ padding: 24, color: "#64748b" }}>No audit events found.</div>
            ) : (
              <div className="cms-table-wrap">
                <table className="cms-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>User</th>
                      <th>Action</th>
                      <th>Activity</th>
                      <th>IP Address</th>
                      <th style={{ width: 90 }}>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => {
                      const action = String(item.action ?? "");
                      const tone =
                        action === "LOGIN_FAILED" || action === "DELETE"
                          ? "red"
                          : action === "LOGIN_SUCCESS" || action === "CREATE"
                            ? "green"
                            : action === "PASSWORD_CHANGE" || action === "CV_DOWNLOAD"
                              ? "amber"
                              : "blue";
                      const dt = item.createdAt ? new Date(String(item.createdAt)).toLocaleString() : "";
                      return (
                        <tr key={String(item.id)}>
                          <td style={{ whiteSpace: "nowrap", fontSize: 12.5, color: "#475569" }}>{dt}</td>
                          <td>
                            <strong style={{ display: "block", fontSize: 13 }}>{String(item.userName || item.userEmail || "System")}</strong>
                            {Boolean(item.userEmail) && <span style={{ fontSize: 12, color: "#64748b" }}>{String(item.userEmail)}</span>}
                          </td>
                          <td><span className={`cms-pill ${tone}`}>{action}</span></td>
                          <td>
                            <span style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", marginRight: 6 }}>{String(item.resource)}</span>
                            <span>{String(item.summary)}</span>
                          </td>
                          <td style={{ fontFamily: "ui-monospace, monospace", fontSize: 12.5, color: "#334155" }}>{String(item.ipAddress || "—")}</td>
                          <td>
                            <button type="button" className="cms-btn cms-btn-ghost cms-btn-sm" onClick={() => openEdit(item)}>Inspect</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="cms-panel">
            {loading ? (
              <div style={{ padding: 24, color: "#64748b" }}>Loading...</div>
            ) : filteredItems.length === 0 ? (
              <div style={{ padding: 24, color: "#64748b" }}>{search ? "No matching records." : "No records yet."}</div>
            ) : (
              <div className="cms-table-wrap">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Details</th>
                    <th>Status</th>
                    <th style={{ width: 170 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => {
                    const id = Number(item.id ?? 0);
                    const img = String(item.imageUrl || item.coverImage || item.photoUrl || item.logoUrl || "");
                    const primary = tab === "seo"
                      ? `${String(item.pageName ?? "")} (${String(item.routePath ?? "")})`
                      : String(
                          item.title || item.name || item.question || item.fullName || item.key || `${item.pageSlug}.${item.sectionKey}` || `#${id}`
                        );
                    const secondary = tab === "users"
                      ? `${String(item.email ?? "")} · ${String(item.role ?? "").toUpperCase()} (${item.role === "admin" ? "All menus" : `${Array.isArray(item.permissions) ? item.permissions.length : 0} menus`})`
                      : tab === "seo"
                        ? `${String(item.title ?? "")} · ${String(item.robots ?? "index, follow")}`
                        : String(
                            item.role || item.variant || item.whenLabel || item.department || item.topic || item.roleTitle || item.isoCode || item.plainText || item.slug || ""
                          );
                    const activeBadge =
                      typeof item.isActive === "boolean"
                        ? item.isActive
                          ? <span className="cms-pill green">Active</span>
                          : <span className="cms-pill gray">Hidden</span>
                        : item.status
                          ? <span className={`cms-pill ${item.status === "new" ? "amber" : item.status === "published" ? "green" : "blue"}`}>{String(item.status)}</span>
                          : <span className="cms-pill gray">Saved</span>;

                    return (
                      <tr key={String(item.id ?? item.key)}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            {img && <img className="cms-thumb" src={img} alt="" />}
                            <div>
                              <strong>{primary}</strong>
                              {Boolean(item.isFeatured) && <span className="cms-pill blue" style={{ marginLeft: 8 }}>Featured</span>}
                            </div>
                          </div>
                        </td>
                        <td style={{ color: "#475569" }}>{secondary}</td>
                        <td>{activeBadge}</td>
                        <td>
                          <div className="cms-actions">
                            {canEdit && (
                              <button type="button" className="cms-btn cms-btn-ghost cms-btn-sm" onClick={() => openEdit(item)}>Edit</button>
                            )}
                            {tab === "applications" && (
                              <a className="cms-btn cms-btn-accent cms-btn-sm" href={`/api/admin/applications/${id}/cv`}>CV</a>
                            )}
                            {canDelete && id > 0 && !(tab === "users" && id === user.id) && (
                              <button type="button" className="cms-btn cms-btn-danger cms-btn-sm" onClick={() => removeItem(id)}>Delete</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            )}
          </div>
        )}
        </main>
      </div>

      {profileOpen && (
        <div className="cms-modal-bg" onClick={() => setProfileOpen(false)}>
          <div className="cms-modal sm" onClick={(e) => e.stopPropagation()}>
            <div className="cms-modal-head">
              <h2>Profile &amp; Password</h2>
              <button type="button" className="cms-btn cms-btn-ghost cms-btn-sm" onClick={() => setProfileOpen(false)}>Close</button>
            </div>
            {profileError && <div className="cms-alert err">{profileError}</div>}
            <div className="cms-field">
              <label>Email</label>
              <input value={user.email} disabled style={{ background: "#f8fafc", color: "#64748b" }} />
            </div>
            <div className="cms-field">
              <label>Display Name</label>
              <input value={profileName} onChange={(e) => setProfileName(e.target.value)} />
            </div>
            <hr style={{ border: 0, borderTop: "1px solid #e2e8f0", margin: "16px 0" }} />
            <div className="cms-field">
              <label>Current Password (only if changing password)</label>
              <div className="cms-pw-wrap">
                <input type={showCurrentPw ? "text" : "password"} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" />
                <button type="button" className="cms-pw-toggle" onClick={() => setShowCurrentPw((v) => !v)} aria-label={showCurrentPw ? "Hide password" : "Show password"}>
                  {showCurrentPw ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <div className="cms-field">
              <label>New Password (min 8 characters)</label>
              <div className="cms-pw-wrap">
                <input type={showNewPw ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" />
                <button type="button" className="cms-pw-toggle" onClick={() => setShowNewPw((v) => !v)} aria-label={showNewPw ? "Hide password" : "Show password"}>
                  {showNewPw ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18 }}>
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setProfileOpen(false)}>Cancel</button>
              <button type="button" className="cms-btn cms-btn-primary" onClick={saveProfile} disabled={profileSaving}>
                {profileSaving ? "Saving..." : "Update Profile"}
              </button>
            </div>
          </div>
        </div>
      )}

      {editing && (
        <div className="cms-modal-bg" onClick={() => setEditing(null)}>
          <div className="cms-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cms-modal-head">
              <h2>{isNew ? `New ${tabTitle}` : `Edit ${tabTitle}`}</h2>
              <button type="button" className="cms-btn cms-btn-ghost cms-btn-sm" onClick={() => setEditing(null)}>Close</button>
            </div>

            {tab === "hero-slides" && (
              <>
                <ImageInput field="imageUrl" label="Slide Image" />
                <div className="cms-field"><label>Alt Text</label><input value={String(editing.alt ?? "")} onChange={(e) => setField("alt", e.target.value)} /></div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Background Color</label><input value={String(editing.bgColor ?? "#0B4A1C")} onChange={(e) => setField("bgColor", e.target.value)} /></div>
                  <div className="cms-field"><label>Sort Order</label><input type="number" value={Number(editing.sortOrder ?? 0)} onChange={(e) => setField("sortOrder", Number(e.target.value))} /></div>
                </div>
                <label className="cms-check"><input type="checkbox" checked={Boolean(editing.isMainCopy)} onChange={(e) => setField("isMainCopy", e.target.checked)} /> Main headline overlay slide</label>
                {Boolean(editing.isMainCopy) ? (
                  <>
                    <div className="cms-field"><label>Headline (use line breaks)</label><textarea value={String(editing.headline ?? "")} onChange={(e) => setField("headline", e.target.value)} /></div>
                    <div className="cms-field"><label>Subheadline</label><textarea value={String(editing.subheadline ?? "")} onChange={(e) => setField("subheadline", e.target.value)} /></div>
                    <div className="cms-grid-2">
                      <div className="cms-field"><label>CTA Label</label><input value={String(editing.ctaLabel ?? "")} onChange={(e) => setField("ctaLabel", e.target.value)} /></div>
                      <div className="cms-field"><label>CTA Link</label><input value={String(editing.ctaHref ?? "")} onChange={(e) => setField("ctaHref", e.target.value)} /></div>
                    </div>
                  </>
                ) : (
                  <div className="cms-grid-2">
                    <div className="cms-field"><label>Mobile Brand</label><input value={String(editing.mobileBrand ?? "")} onChange={(e) => setField("mobileBrand", e.target.value)} /></div>
                    <div className="cms-field"><label>Mobile Title</label><input value={String(editing.mobileTitle ?? "")} onChange={(e) => setField("mobileTitle", e.target.value)} /></div>
                    <div className="cms-field"><label>Mobile Line</label><input value={String(editing.mobileLine ?? "")} onChange={(e) => setField("mobileLine", e.target.value)} /></div>
                  </div>
                )}
                <label className="cms-check"><input type="checkbox" checked={Boolean(editing.isActive)} onChange={(e) => setField("isActive", e.target.checked)} /> Active</label>
              </>
            )}

            {tab === "categories" && (
              <>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Name</label><input value={String(editing.name ?? "")} onChange={(e) => setField("name", e.target.value)} /></div>
                  <div className="cms-field"><label>Slug</label><input value={String(editing.slug ?? "")} onChange={(e) => setField("slug", e.target.value)} /></div>
                </div>
                <div className="cms-field"><label>Sort Order</label><input type="number" value={Number(editing.sortOrder ?? 0)} onChange={(e) => setField("sortOrder", Number(e.target.value))} /></div>
                <label className="cms-check"><input type="checkbox" checked={Boolean(editing.isActive)} onChange={(e) => setField("isActive", e.target.checked)} /> Active</label>
              </>
            )}

            {tab === "products" && (
              <>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Product Name</label><input value={String(editing.name ?? "")} onChange={(e) => setField("name", e.target.value)} /></div>
                  <div className="cms-field"><label>Slug</label><input value={String(editing.slug ?? "")} onChange={(e) => setField("slug", e.target.value)} /></div>
                </div>
                <div className="cms-grid-2">
                  <div className="cms-field">
                    <label>Category</label>
                    <select value={Number(editing.categoryId ?? 0)} onChange={(e) => setField("categoryId", Number(e.target.value))}>
                      {categories.map((c) => <option key={String(c.id)} value={Number(c.id)}>{String(c.name)}</option>)}
                    </select>
                  </div>
                  <div className="cms-field"><label>Brand</label><input value={String(editing.brand ?? "")} onChange={(e) => setField("brand", e.target.value)} /></div>
                </div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Variant</label><input value={String(editing.variant ?? "")} onChange={(e) => setField("variant", e.target.value)} /></div>
                  <div className="cms-field"><label>Pack Size</label><input value={String(editing.size ?? "")} onChange={(e) => setField("size", e.target.value)} /></div>
                </div>
                <ImageInput field="imageUrl" label="Product Image" />
                <div className="cms-field"><label>Details (one bullet per line)</label><textarea value={String(editing.detailsText ?? "")} onChange={(e) => setField("detailsText", e.target.value)} /></div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Sort Order</label><input type="number" value={Number(editing.sortOrder ?? 0)} onChange={(e) => setField("sortOrder", Number(e.target.value))} /></div>
                  <div style={{ display: "flex", gap: 16, alignItems: "center", paddingTop: 18 }}>
                    <label className="cms-check"><input type="checkbox" checked={Boolean(editing.isFeatured)} onChange={(e) => setField("isFeatured", e.target.checked)} /> Featured on Home</label>
                    <label className="cms-check"><input type="checkbox" checked={Boolean(editing.isActive)} onChange={(e) => setField("isActive", e.target.checked)} /> Active</label>
                  </div>
                </div>
              </>
            )}

            {tab === "news" && (
              <>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Title</label><input value={String(editing.title ?? "")} onChange={(e) => setField("title", e.target.value)} /></div>
                  <div className="cms-field"><label>Slug</label><input value={String(editing.slug ?? "")} onChange={(e) => setField("slug", e.target.value)} /></div>
                </div>
                <div className="cms-grid-2">
                  <div className="cms-field">
                    <label>Kind</label>
                    <select value={String(editing.kind ?? "News")} onChange={(e) => setField("kind", e.target.value)}>
                      <option value="News">News</option>
                      <option value="Event">Event</option>
                    </select>
                  </div>
                  <div className="cms-field"><label>Date / When Label</label><input value={String(editing.whenLabel ?? "")} onChange={(e) => setField("whenLabel", e.target.value)} /></div>
                </div>
                <div className="cms-field"><label>Summary</label><textarea value={String(editing.summary ?? "")} onChange={(e) => setField("summary", e.target.value)} /></div>
                <ImageInput field="coverImage" label="Cover Image" />
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Cover Alt</label><input value={String(editing.coverAlt ?? "")} onChange={(e) => setField("coverAlt", e.target.value)} /></div>
                  <div className="cms-field"><label>Cover Focal Position</label><input value={String(editing.coverPos ?? "50% 50%")} onChange={(e) => setField("coverPos", e.target.value)} /></div>
                </div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Author</label><input value={String(editing.author ?? "")} onChange={(e) => setField("author", e.target.value)} /></div>
                  <div className="cms-field">
                    <label>Status</label>
                    <select value={String(editing.status ?? "published")} onChange={(e) => setField("status", e.target.value)}>
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div className="cms-field"><label>Tags (one per line)</label><textarea value={String(editing.tagsText ?? "")} onChange={(e) => setField("tagsText", e.target.value)} /></div>
                <div className="cms-field"><label>Article Body Blocks (JSON)</label><textarea className="mono" value={String(editing.bodyJson ?? "[]")} onChange={(e) => setField("bodyJson", e.target.value)} /></div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Sort Order</label><input type="number" value={Number(editing.sortOrder ?? 0)} onChange={(e) => setField("sortOrder", Number(e.target.value))} /></div>
                  <label className="cms-check" style={{ paddingTop: 22 }}><input type="checkbox" checked={Boolean(editing.isLinked)} onChange={(e) => setField("isLinked", e.target.checked)} /> Link card to article page</label>
                </div>
              </>
            )}

            {tab === "jobs" && (
              <>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Job Title</label><input value={String(editing.title ?? "")} onChange={(e) => setField("title", e.target.value)} /></div>
                  <div className="cms-field"><label>Slug</label><input value={String(editing.slug ?? "")} onChange={(e) => setField("slug", e.target.value)} /></div>
                </div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Department</label><input value={String(editing.department ?? "")} onChange={(e) => setField("department", e.target.value)} /></div>
                  <div className="cms-field"><label>Location</label><input value={String(editing.location ?? "")} onChange={(e) => setField("location", e.target.value)} /></div>
                </div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Employment Type</label><input value={String(editing.employmentType ?? "Full-time")} onChange={(e) => setField("employmentType", e.target.value)} /></div>
                  <div className="cms-field"><label>Work Mode</label><input value={String(editing.workMode ?? "")} onChange={(e) => setField("workMode", e.target.value)} /></div>
                </div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Experience</label><input value={String(editing.experience ?? "")} onChange={(e) => setField("experience", e.target.value)} /></div>
                  <div className="cms-field"><label>Salary</label><input value={String(editing.salary ?? "")} onChange={(e) => setField("salary", e.target.value)} /></div>
                </div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Education</label><input value={String(editing.education ?? "")} onChange={(e) => setField("education", e.target.value)} /></div>
                  <div className="cms-field"><label>Deadline</label><input value={String(editing.deadline ?? "")} onChange={(e) => setField("deadline", e.target.value)} /></div>
                </div>
                <div className="cms-field"><label>Posted Label</label><input value={String(editing.postedLabel ?? "")} onChange={(e) => setField("postedLabel", e.target.value)} /></div>
                <div className="cms-field"><label>Summary</label><textarea value={String(editing.summary ?? "")} onChange={(e) => setField("summary", e.target.value)} /></div>
                <div className="cms-field"><label>About Role</label><textarea value={String(editing.about ?? "")} onChange={(e) => setField("about", e.target.value)} /></div>
                <div className="cms-field"><label>Responsibilities (one per line)</label><textarea value={String(editing.respText ?? "")} onChange={(e) => setField("respText", e.target.value)} /></div>
                <div className="cms-field"><label>Requirements (one per line)</label><textarea value={String(editing.reqText ?? "")} onChange={(e) => setField("reqText", e.target.value)} /></div>
                <label className="cms-check"><input type="checkbox" checked={Boolean(editing.isActive)} onChange={(e) => setField("isActive", e.target.checked)} /> Active (visible on Careers page)</label>
              </>
            )}

            {tab === "team" && (
              <>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Full Name</label><input value={String(editing.name ?? "")} onChange={(e) => setField("name", e.target.value)} /></div>
                  <div className="cms-field"><label>Role / Title</label><input value={String(editing.role ?? "")} onChange={(e) => setField("role", e.target.value)} /></div>
                </div>
                <ImageInput field="photoUrl" label="Portrait Photo" />
                <div className="cms-field"><label>Sort Order (0 = top CEO row)</label><input type="number" value={Number(editing.sortOrder ?? 0)} onChange={(e) => setField("sortOrder", Number(e.target.value))} /></div>
                <label className="cms-check"><input type="checkbox" checked={Boolean(editing.isActive)} onChange={(e) => setField("isActive", e.target.checked)} /> Active</label>
              </>
            )}

            {tab === "certifications" && (
              <>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Title</label><input value={String(editing.title ?? "")} onChange={(e) => setField("title", e.target.value)} /></div>
                  <div className="cms-field"><label>Plain Description</label><input value={String(editing.plainText ?? "")} onChange={(e) => setField("plainText", e.target.value)} /></div>
                </div>
                <div className="cms-field"><label>Featured Note (optional)</label><textarea value={String(editing.note ?? "")} onChange={(e) => setField("note", e.target.value)} /></div>
                <ImageInput field="logoUrl" label="Logo Image" />
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Width (px)</label><input type="number" value={Number(editing.width ?? 353)} onChange={(e) => setField("width", Number(e.target.value))} /></div>
                  <div className="cms-field"><label>Height (px)</label><input type="number" value={Number(editing.height ?? 352)} onChange={(e) => setField("height", Number(e.target.value))} /></div>
                </div>
                <label className="cms-check"><input type="checkbox" checked={Boolean(editing.isFeatured)} onChange={(e) => setField("isFeatured", e.target.checked)} /> Featured Card</label>
                <label className="cms-check"><input type="checkbox" checked={Boolean(editing.isActive)} onChange={(e) => setField("isActive", e.target.checked)} /> Active</label>
              </>
            )}

            {tab === "genuine-checks" && (
              <>
                <div className="cms-field"><label>Title</label><input value={String(editing.title ?? "")} onChange={(e) => setField("title", e.target.value)} /></div>
                <div className="cms-field"><label>Description</label><textarea value={String(editing.text ?? "")} onChange={(e) => setField("text", e.target.value)} /></div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Spot X (%)</label><input value={String(editing.spotX ?? "")} onChange={(e) => setField("spotX", e.target.value)} placeholder="optional e.g. 54" /></div>
                  <div className="cms-field"><label>Spot Y (%)</label><input value={String(editing.spotY ?? "")} onChange={(e) => setField("spotY", e.target.value)} placeholder="optional e.g. 87" /></div>
                </div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Spot Zoom</label><input value={String(editing.spotZoom ?? "")} onChange={(e) => setField("spotZoom", e.target.value)} placeholder="optional e.g. 1500" /></div>
                  <div className="cms-field"><label>Sort Order</label><input type="number" value={Number(editing.sortOrder ?? 0)} onChange={(e) => setField("sortOrder", Number(e.target.value))} /></div>
                </div>
                <label className="cms-check"><input type="checkbox" checked={Boolean(editing.isActive)} onChange={(e) => setField("isActive", e.target.checked)} /> Active</label>
              </>
            )}

            {tab === "faqs" && (
              <>
                <div className="cms-field"><label>Question</label><input value={String(editing.question ?? "")} onChange={(e) => setField("question", e.target.value)} /></div>
                <div className="cms-field"><label>Answer</label><textarea value={String(editing.answer ?? "")} onChange={(e) => setField("answer", e.target.value)} /></div>
                <div className="cms-field"><label>Sort Order</label><input type="number" value={Number(editing.sortOrder ?? 0)} onChange={(e) => setField("sortOrder", Number(e.target.value))} /></div>
                <label className="cms-check"><input type="checkbox" checked={Boolean(editing.isActive)} onChange={(e) => setField("isActive", e.target.checked)} /> Active</label>
              </>
            )}

            {tab === "countries" && (
              <>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Country Name</label><input value={String(editing.name ?? "")} onChange={(e) => setField("name", e.target.value)} /></div>
                  <div className="cms-field"><label>ISO Code (e.g. BD)</label><input value={String(editing.isoCode ?? "")} onChange={(e) => setField("isoCode", e.target.value)} /></div>
                </div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Latitude</label><input type="number" step="0.01" value={Number(editing.lat ?? 0)} onChange={(e) => setField("lat", Number(e.target.value))} /></div>
                  <div className="cms-field"><label>Longitude</label><input type="number" step="0.01" value={Number(editing.lon ?? 0)} onChange={(e) => setField("lon", Number(e.target.value))} /></div>
                </div>
                <label className="cms-check"><input type="checkbox" checked={Boolean(editing.isActive)} onChange={(e) => setField("isActive", e.target.checked)} /> Active</label>
              </>
            )}

            {tab === "sections" && (
              <>
                <p style={{ margin: "0 0 12px", color: "#475569" }}>Section: <strong>{String(editing.pageSlug)}.{String(editing.sectionKey)}</strong></p>
                <div className="cms-field"><label>Section Content (JSON)</label><textarea className="mono" value={String(editing.contentJson ?? "{}")} onChange={(e) => setField("contentJson", e.target.value)} /></div>
              </>
            )}

            {tab === "settings" && (
              <>
                <p style={{ margin: "0 0 12px", color: "#475569" }}>Setting Key: <strong>{String(editing.key)}</strong></p>
                <div className="cms-field"><label>Value (JSON)</label><textarea className="mono" value={String(editing.valueJson ?? "{}")} onChange={(e) => setField("valueJson", e.target.value)} /></div>
              </>
            )}

            {tab === "inquiries" && (
              <>
                <p><strong>From:</strong> {String(editing.name)} ({String(editing.contactInfo)})</p>
                <p><strong>Topic:</strong> {String(editing.topic)}</p>
                <p style={{ whiteSpace: "pre-wrap", background: "#f8fafc", padding: 12, borderRadius: 8 }}>{String(editing.message || "(No message)")}</p>
                <div className="cms-field">
                  <label>Status</label>
                  <select value={String(editing.status ?? "new")} onChange={(e) => setField("status", e.target.value)}>
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="cms-field"><label>Internal Admin Note</label><textarea value={String(editing.adminNote ?? "")} onChange={(e) => setField("adminNote", e.target.value)} /></div>
              </>
            )}

            {tab === "applications" && (
              <>
                <p><strong>Candidate:</strong> {String(editing.fullName)}</p>
                <p><strong>Role:</strong> {String(editing.roleTitle)}</p>
                <p><strong>Contact:</strong> {String(editing.phone)} · {String(editing.email)}</p>
                <p>
                  <strong>CV:</strong> {String(editing.cvFilename)}{" "}
                  <a className="cms-btn cms-btn-accent cms-btn-sm" href={`/api/admin/applications/${Number(editing.id)}/cv`}>Download CV</a>
                </p>
                {Boolean(editing.note) && <p style={{ whiteSpace: "pre-wrap", background: "#f8fafc", padding: 12, borderRadius: 8 }}>{String(editing.note)}</p>}
                <div className="cms-field">
                  <label>Status</label>
                  <select value={String(editing.status ?? "new")} onChange={(e) => setField("status", e.target.value)}>
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <div className="cms-field"><label>HR / Admin Note</label><textarea value={String(editing.adminNote ?? "")} onChange={(e) => setField("adminNote", e.target.value)} /></div>
              </>
            )}

            {tab === "users" && (
              <>
                <div className="cms-grid-2">
                  <div className="cms-field">
                    <label>Full Name</label>
                    <input value={String(editing.name ?? "")} onChange={(e) => setField("name", e.target.value)} placeholder="e.g. Sarah Khan" />
                  </div>
                  <div className="cms-field">
                    <label>Email</label>
                    <input
                      type="email"
                      value={String(editing.email ?? "")}
                      disabled={!isNew}
                      style={!isNew ? { background: "#f8fafc", color: "#64748b" } : undefined}
                      onChange={(e) => setField("email", e.target.value)}
                      placeholder="user@aml.com.bd"
                    />
                  </div>
                </div>
                <div className="cms-field">
                  <label>Role Preset</label>
                  <select
                    value={String(editing.role ?? "editor")}
                    onChange={(e) => {
                      const nextRole = e.target.value as CmsRole;
                      setEditing((cur) =>
                        cur
                          ? {
                              ...cur,
                              role: nextRole,
                              permissions: nextRole === "custom" ? (Array.isArray(cur.permissions) ? cur.permissions : []) : [...ROLE_PRESETS[nextRole]],
                            }
                          : cur
                      );
                    }}
                  >
                    {CMS_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_META[r].label} — {ROLE_META[r].description}
                      </option>
                    ))}
                  </select>
                </div>

                {String(editing.role) === "admin" ? (
                  <div className="cms-alert ok" style={{ marginBottom: 14 }}>
                    Admin role automatically has full access to all menus, routes, and user management.
                  </div>
                ) : (
                  <div className="cms-field">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <label style={{ margin: 0 }}>Menu / Route Permissions</label>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button type="button" className="cms-btn cms-btn-ghost cms-btn-sm" onClick={() => setField("permissions", [...ALL_MENU_KEYS])}>
                          Select All
                        </button>
                        <button type="button" className="cms-btn cms-btn-ghost cms-btn-sm" onClick={() => setField("permissions", [])}>
                          Clear
                        </button>
                      </div>
                    </div>
                    <div className="cms-perm-box">
                      {(["Content", "Site & Sections", "Inbox"] as const).map((group) => (
                        <div key={group} className="cms-perm-group">
                          <div className="cms-perm-group-title">{group}</div>
                          <div className="cms-perm-grid">
                            {MENU_PERMISSIONS.filter((m) => m.group === group).map((m) => {
                              const selected = Array.isArray(editing.permissions) ? (editing.permissions as string[]) : [];
                              const checked = selected.includes(m.key);
                              return (
                                <label key={m.key} className={`cms-perm-item${checked ? " on" : ""}`}>
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) => {
                                      const next = e.target.checked
                                        ? [...new Set([...selected, m.key])]
                                        : selected.filter((k) => k !== m.key);
                                      setField("permissions", next);
                                    }}
                                  />
                                  <span>{m.label}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="cms-field">
                  <label>{isNew ? "Password (min 8 characters)" : "Reset Password (leave blank to keep current)"}</label>
                  <div className="cms-pw-wrap">
                    <input
                      type={showUserPw ? "text" : "password"}
                      value={String(isNew ? (editing.password ?? "") : (editing.newPassword ?? ""))}
                      onChange={(e) => setField(isNew ? "password" : "newPassword", e.target.value)}
                      autoComplete="new-password"
                      placeholder={isNew ? "Enter strong password" : "Optional new password"}
                    />
                    <button type="button" className="cms-pw-toggle" onClick={() => setShowUserPw((v) => !v)} aria-label={showUserPw ? "Hide password" : "Show password"}>
                      {showUserPw ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
                <label className="cms-check">
                  <input type="checkbox" checked={Boolean(editing.isActive)} onChange={(e) => setField("isActive", e.target.checked)} /> Account Active (unchecking immediately revokes sessions)
                </label>
              </>
            )}

            {tab === "seo" && (
              <>
                <div className="cms-seo-preview">
                  <div className="cms-seo-url">https://aml.com.bd{String(editing.routePath || "/")}</div>
                  <div className="cms-seo-title">{String(editing.title || "Page Title")}</div>
                  <div className="cms-seo-desc">{String(editing.description || "Meta description preview...")}</div>
                </div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Route Path</label><input value={String(editing.routePath ?? "")} onChange={(e) => setField("routePath", e.target.value)} placeholder="/about" /></div>
                  <div className="cms-field"><label>Page Name</label><input value={String(editing.pageName ?? "")} onChange={(e) => setField("pageName", e.target.value)} placeholder="About" /></div>
                </div>
                <div className="cms-field">
                  <label>Meta Title ({String(editing.title ?? "").length}/60 recommended)</label>
                  <input value={String(editing.title ?? "")} onChange={(e) => setField("title", e.target.value)} />
                </div>
                <div className="cms-field">
                  <label>Meta Description ({String(editing.description ?? "").length}/160 recommended)</label>
                  <textarea value={String(editing.description ?? "")} onChange={(e) => setField("description", e.target.value)} />
                </div>
                <div className="cms-field"><label>Keywords (comma separated)</label><input value={String(editing.keywords ?? "")} onChange={(e) => setField("keywords", e.target.value)} placeholder="Ziya toothpaste, Halal personal care, Bangladesh" /></div>
                <div className="cms-grid-2">
                  <div className="cms-field"><label>Open Graph Title (optional)</label><input value={String(editing.ogTitle ?? "")} onChange={(e) => setField("ogTitle", e.target.value)} /></div>
                  <div className="cms-field">
                    <label>Search Indexing (Robots)</label>
                    <select value={String(editing.robots ?? "index, follow")} onChange={(e) => setField("robots", e.target.value)}>
                      <option value="index, follow">index, follow (Public)</option>
                      <option value="noindex, nofollow">noindex, nofollow (Hidden)</option>
                      <option value="index, nofollow">index, nofollow</option>
                    </select>
                  </div>
                </div>
                <div className="cms-field"><label>Open Graph Description (optional)</label><textarea value={String(editing.ogDescription ?? "")} onChange={(e) => setField("ogDescription", e.target.value)} /></div>
                <ImageInput field="ogImage" label="Open Graph Share Image" />
                <div className="cms-field"><label>Canonical URL (optional)</label><input value={String(editing.canonicalUrl ?? "")} onChange={(e) => setField("canonicalUrl", e.target.value)} placeholder="https://aml.com.bd/about" /></div>
                <div className="cms-field"><label>JSON-LD Structured Data (optional JSON)</label><textarea className="mono" value={String(editing.jsonLdText ?? "")} onChange={(e) => setField("jsonLdText", e.target.value)} placeholder='{"@context":"https://schema.org","@type":"Organization"}' /></div>
              </>
            )}

            {tab === "audit-logs" && (
              <>
                <div className="cms-grid-2" style={{ marginBottom: 12 }}>
                  <div><strong>Timestamp:</strong><br />{editing.createdAt ? new Date(String(editing.createdAt)).toLocaleString() : "—"}</div>
                  <div><strong>Action:</strong><br />{String(editing.action)} ({String(editing.resource)})</div>
                  <div><strong>Actor:</strong><br />{String(editing.userName || "—")} ({String(editing.userEmail || "—")})</div>
                  <div><strong>IP Address:</strong><br /><code>{String(editing.ipAddress || "—")}</code></div>
                </div>
                <div className="cms-field">
                  <label>Summary</label>
                  <input value={String(editing.summary ?? "")} readOnly style={{ background: "#f8fafc" }} />
                </div>
                <div className="cms-field">
                  <label>User-Agent / Browser</label>
                  <input value={String(editing.userAgent ?? "")} readOnly style={{ background: "#f8fafc", fontSize: 12 }} />
                </div>
                {Boolean(editing.before) && (
                  <div className="cms-field">
                    <label>Before Snapshot</label>
                    <textarea className="mono" readOnly value={JSON.stringify(editing.before, null, 2)} style={{ background: "#f8fafc" }} />
                  </div>
                )}
                {Boolean(editing.after) && (
                  <div className="cms-field">
                    <label>After Snapshot</label>
                    <textarea className="mono" readOnly value={JSON.stringify(editing.after, null, 2)} style={{ background: "#f8fafc" }} />
                  </div>
                )}
              </>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18 }}>
              <button type="button" className="cms-btn cms-btn-ghost" onClick={() => setEditing(null)}>{tab === "audit-logs" ? "Close" : "Cancel"}</button>
              {tab !== "audit-logs" && (
                <button type="button" className="cms-btn cms-btn-primary" onClick={saveEdit} disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
