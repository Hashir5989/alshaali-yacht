import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

function sanitizeBaseName(originalName) {
  const base = path.basename(originalName, path.extname(originalName));
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return cleaned || "media";
}

export function isManagedUploadKey(storageKey) {
  return (
    typeof storageKey === "string" &&
    storageKey.startsWith("public/uploads/") &&
    !storageKey.includes("..")
  );
}

export async function saveLocalMediaFile({ buffer, originalName, extension }) {
  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");

  const safeBase = sanitizeBaseName(originalName);
  const uniquePrefix = crypto.randomUUID().slice(0, 12);
  const filename = `${uniquePrefix}-${safeBase}${extension}`;

  const relDir = path.posix.join("public", "uploads", year, month);
  const absDir = path.join(process.cwd(), "public", "uploads", year, month);

  await fs.mkdir(absDir, { recursive: true });

  const absFile = path.join(absDir, filename);
  await fs.writeFile(absFile, buffer);

  const storageKey = path.posix.join(relDir, filename);
  const url = path.posix.join("/uploads", year, month, filename);

  return {
    filename,
    storageKey,
    url,
    storageProvider: "LOCAL",
  };
}

export async function deleteManagedLocalFile(storageKey) {
  if (!isManagedUploadKey(storageKey)) {
    return false;
  }

  const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
  const absTarget = path.resolve(process.cwd(), storageKey);

  if (!absTarget.startsWith(uploadsRoot + path.sep)) {
    return false;
  }

  try {
    await fs.unlink(absTarget);
    return true;
  } catch (err) {
    if (err?.code === "ENOENT") return false;
    throw err;
  }
}
