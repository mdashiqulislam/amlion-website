import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

const PUBLIC_UPLOADS_ROOT = path.resolve(process.cwd(), "public", "uploads");
const PRIVATE_CVS_ROOT = path.resolve(process.cwd(), "storage", "private", "cvs");

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_CV_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  "image/webp": ".webp",
  "image/png": ".png",
  "image/jpeg": ".jpg",
};

const ALLOWED_CV_EXT = new Set([".pdf", ".doc", ".docx"]);
const ALLOWED_CV_MIME = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/octet-stream", // some browsers send this for .doc/.docx
]);

function ymFolder(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

export async function savePublicImage(file: File): Promise<{
  url: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
}> {
  if (!file || file.size === 0) {
    throw new Error("Empty image file.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image exceeds 5 MB limit.");
  }
  const ext = ALLOWED_IMAGE_MIME[file.type];
  if (!ext) {
    throw new Error("Only WebP, PNG, and JPEG images are allowed.");
  }

  const folder = ymFolder();
  const dir = path.join(PUBLIC_UPLOADS_ROOT, folder);
  await fs.mkdir(dir, { recursive: true });

  const id = crypto.randomUUID();
  const safeName = `${id}${ext}`;
  const fullPath = path.join(dir, safeName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(fullPath, buffer);

  return {
    url: `/uploads/${folder}/${safeName}`,
    filename: file.name.slice(0, 250),
    mimeType: file.type,
    sizeBytes: buffer.byteLength,
  };
}

export async function savePrivateCv(file: File): Promise<{
  storedPath: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
}> {
  if (!file || file.size === 0) {
    throw new Error("Please attach your CV.");
  }
  if (file.size > MAX_CV_BYTES) {
    throw new Error("CV file exceeds the 5 MB limit.");
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_CV_EXT.has(ext)) {
    throw new Error("Only PDF or Word (.doc, .docx) files are allowed.");
  }
  if (file.type && !ALLOWED_CV_MIME.has(file.type)) {
    throw new Error("Unsupported CV file type.");
  }

  const folder = ymFolder();
  const dir = path.join(PRIVATE_CVS_ROOT, folder);
  await fs.mkdir(dir, { recursive: true });

  const id = crypto.randomUUID();
  const storedRel = `${folder}/${id}${ext}`;
  const fullPath = path.join(PRIVATE_CVS_ROOT, storedRel);
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(fullPath, buffer);

  return {
    storedPath: storedRel,
    filename: path.basename(file.name).slice(0, 250),
    mimeType: file.type || "application/octet-stream",
    sizeBytes: buffer.byteLength,
  };
}

export function resolvePrivateCvPath(storedRel: string): string {
  const resolved = path.resolve(PRIVATE_CVS_ROOT, storedRel);
  if (!resolved.startsWith(PRIVATE_CVS_ROOT + path.sep)) {
    throw new Error("Invalid CV path.");
  }
  return resolved;
}
