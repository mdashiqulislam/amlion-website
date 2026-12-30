export const CMS_ROLES = ["admin", "editor", "hr", "custom"] as const;
export type CmsRole = (typeof CMS_ROLES)[number];

export const ROLE_META: Record<CmsRole, { label: string; description: string }> = {
  admin: {
    label: "Admin",
    description: "Full access to all menus, settings, inbox, and user management.",
  },
  editor: {
    label: "Editor",
    description: "Preset for website content, sections, and inquiries (customizable below).",
  },
  hr: {
    label: "HR",
    description: "Preset for jobs, job applications, and CV downloads (customizable below).",
  },
  custom: {
    label: "Custom",
    description: "Pick exact menu/route permissions below.",
  },
};

export const MENU_PERMISSIONS = [
  { key: "hero-slides", label: "Hero Slides", group: "Content" },
  { key: "products", label: "Products", group: "Content" },
  { key: "categories", label: "Categories", group: "Content" },
  { key: "news", label: "News & Events", group: "Content" },
  { key: "jobs", label: "Jobs & Careers", group: "Content" },
  { key: "team", label: "Team Members", group: "Content" },
  { key: "certifications", label: "Certifications", group: "Site & Sections" },
  { key: "genuine-checks", label: "Genuine Checks", group: "Site & Sections" },
  { key: "faqs", label: "FAQs", group: "Site & Sections" },
  { key: "countries", label: "Export Countries", group: "Site & Sections" },
  { key: "sections", label: "Page Sections", group: "Site & Sections" },
  { key: "seo", label: "SEO Optimization", group: "Site & Sections" },
  { key: "settings", label: "Site Settings", group: "Site & Sections" },
  { key: "inquiries", label: "Contact Inquiries", group: "Inbox" },
  { key: "applications", label: "Job Applications & CVs", group: "Inbox" },
] as const;

export type MenuPermissionKey = (typeof MENU_PERMISSIONS)[number]["key"];
export const ALL_MENU_KEYS: MenuPermissionKey[] = MENU_PERMISSIONS.map((m) => m.key);

export const ROLE_PRESETS: Record<CmsRole, MenuPermissionKey[]> = {
  admin: [...ALL_MENU_KEYS],
  editor: [
    "hero-slides",
    "products",
    "categories",
    "news",
    "team",
    "certifications",
    "genuine-checks",
    "faqs",
    "countries",
    "sections",
    "seo",
    "inquiries",
  ],
  hr: ["jobs", "applications"],
  custom: [],
};

const MEDIA_MENUS = new Set(["hero-slides", "products", "news", "team", "certifications", "seo"]);

export type RbacSubject = {
  role: string;
  permissions?: string[] | null;
};

export function resolveEffectivePermissions(subject: RbacSubject): string[] {
  if (subject.role === "admin") return [...ALL_MENU_KEYS, "users", "audit-logs"];
  if (Array.isArray(subject.permissions)) return subject.permissions;
  if (subject.role === "editor") return ROLE_PRESETS.editor;
  if (subject.role === "hr") return ROLE_PRESETS.hr;
  return [];
}

export function canAccessResource(subject: RbacSubject, resource: string, _method: string = "GET"): boolean {
  if (subject.role === "admin") return true;
  if (resource === "overview") return true;
  if (resource === "users" || resource === "audit-logs") return false;
  if (resource === "media") return canUploadMedia(subject);

  const allowed = resolveEffectivePermissions(subject);
  return allowed.includes(resource);
}

export function canUploadMedia(subject: RbacSubject): boolean {
  if (subject.role === "admin") return true;
  const allowed = resolveEffectivePermissions(subject);
  return allowed.some((k) => MEDIA_MENUS.has(k));
}

export function canDownloadCv(subject: RbacSubject): boolean {
  if (subject.role === "admin") return true;
  const allowed = resolveEffectivePermissions(subject);
  return allowed.includes("applications");
}
