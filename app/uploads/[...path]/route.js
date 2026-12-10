import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

export async function GET(_request, { params }) {
  const segments = params?.path;
  if (!Array.isArray(segments) || segments.length !== 3) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const [year, month, filename] = segments;
  if (
    !/^\d{4}$/.test(year) ||
    !/^\d{2}$/.test(month) ||
    !/^[a-z0-9][a-z0-9._-]*\.[a-z0-9]+$/i.test(filename)
  ) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const ext = path.extname(filename).toLowerCase();
  const mimeType = MIME_BY_EXT[ext];
  if (!mimeType) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
  const absPath = path.resolve(uploadsRoot, year, month, filename);
  if (!absPath.startsWith(uploadsRoot + path.sep)) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  try {
    const data = await fs.readFile(absPath);
    const headers = {
      "Content-Type": mimeType,
      "Content-Length": String(data.length),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    };
    if (ext === ".svg") {
      headers["Content-Security-Policy"] = "sandbox";
    }
    return new NextResponse(data, { status: 200, headers });
  } catch (err) {
    if (err?.code === "ENOENT") {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
    return NextResponse.json({ error: "Unable to read file." }, { status: 500 });
  }
}
