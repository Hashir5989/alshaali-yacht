import path from "path";

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

const ALLOWED_IMAGE_TYPES = new Map([
  ["image/jpeg", [".jpg", ".jpeg"]],
  ["image/png", [".png"]],
  ["image/webp", [".webp"]],
  ["image/svg+xml", [".svg"]],
]);

const ALLOWED_VIDEO_TYPES = new Map([
  ["video/mp4", [".mp4"]],
  ["video/webm", [".webm"]],
]);

const UNSAFE_SVG_PATTERNS = [
  /<script[\s>]/i,
  /javascript\s*:/i,
  /data\s*:\s*text\/html/i,
  /<foreignObject[\s>]/i,
  /<iframe[\s>]/i,
  /<object[\s>]/i,
  /<embed[\s>]/i,
  /\son[a-z]+\s*=/i,
];

function startsWithBytes(buffer, bytes, offset = 0) {
  if (buffer.length < offset + bytes.length) return false;
  for (let i = 0; i < bytes.length; i += 1) {
    if (buffer[offset + i] !== bytes[i]) return false;
  }
  return true;
}

function detectSignature(buffer, claimedMime) {
  if (claimedMime === "image/jpeg") {
    return startsWithBytes(buffer, [0xff, 0xd8, 0xff]);
  }
  if (claimedMime === "image/png") {
    return startsWithBytes(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  }
  if (claimedMime === "image/webp") {
    return (
      startsWithBytes(buffer, [0x52, 0x49, 0x46, 0x46], 0) &&
      startsWithBytes(buffer, [0x57, 0x45, 0x42, 0x50], 8)
    );
  }
  if (claimedMime === "image/svg+xml") {
    const text = buffer.toString("utf8").replace(/^\uFEFF/, "").trimStart();
    if (!text.startsWith("<svg") && !text.startsWith("<?xml")) {
      return false;
    }
    if (!/<svg[\s>]/i.test(text)) {
      return false;
    }
    for (const pattern of UNSAFE_SVG_PATTERNS) {
      if (pattern.test(text)) {
        return false;
      }
    }
    return true;
  }
  if (claimedMime === "video/mp4") {
    return startsWithBytes(buffer, [0x66, 0x74, 0x79, 0x70], 4);
  }
  if (claimedMime === "video/webm") {
    return startsWithBytes(buffer, [0x1a, 0x45, 0xdf, 0xa3], 0);
  }
  return false;
}

export function validateUploadedFile({ file, buffer }) {
  if (!file || typeof file.name !== "string" || !buffer) {
    return { ok: false, error: "A valid file is required." };
  }

  if (buffer.length === 0) {
    return { ok: false, error: "Uploaded file cannot be empty." };
  }

  const mimeType = (file.type || "").toLowerCase();
  const ext = path.extname(file.name).toLowerCase();

  let mediaType = null;
  let allowedExts = null;

  if (ALLOWED_IMAGE_TYPES.has(mimeType)) {
    mediaType = "IMAGE";
    allowedExts = ALLOWED_IMAGE_TYPES.get(mimeType);
  } else if (ALLOWED_VIDEO_TYPES.has(mimeType)) {
    mediaType = "VIDEO";
    allowedExts = ALLOWED_VIDEO_TYPES.get(mimeType);
  } else {
    return {
      ok: false,
      error:
        "Unsupported file type. Allowed formats: JPEG, PNG, WebP, safe SVG, MP4, and WebM.",
    };
  }

  if (!allowedExts.includes(ext)) {
    return {
      ok: false,
      error: `File extension "${ext || "(none)"}" does not match MIME type ${mimeType}.`,
    };
  }

  const maxSize =
    mediaType === "VIDEO" ? MAX_VIDEO_SIZE_BYTES : MAX_IMAGE_SIZE_BYTES;
  if (buffer.length > maxSize) {
    const maxMb = Math.round(maxSize / (1024 * 1024));
    return {
      ok: false,
      error: `File exceeds maximum allowed size of ${maxMb} MB for ${mediaType.toLowerCase()} uploads.`,
    };
  }

  if (!detectSignature(buffer, mimeType)) {
    return {
      ok: false,
      error:
        "File content failed signature/safety validation for the declared file type.",
    };
  }

  return {
    ok: true,
    mediaType,
    mimeType,
    extension: ext,
    sizeBytes: buffer.length,
  };
}
