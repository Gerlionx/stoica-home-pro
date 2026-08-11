import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";

export const UPLOADS_DIR = join(process.cwd(), "uploads");

const ALLOWED_MIME = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

export type SavedUpload = {
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
};

/**
 * Persists an uploaded raster image under uploads/.
 * SVG/GIF/AVIF and unknown MIME types are rejected. Raster images are
 * auto-oriented (EXIF) via sharp when available.
 */
export async function saveUploadedFile(file: File, options?: { maxBytes?: number }): Promise<SavedUpload> {
  const maxBytes = options?.maxBytes ?? MAX_UPLOAD_BYTES;
  if (file.size <= 0 || file.size > maxBytes) {
    throw new Error(`File must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))}MB`);
  }

  const mimeType = (file.type || "").toLowerCase();
  if (!ALLOWED_MIME.has(mimeType)) {
    throw new Error("Only JPEG, PNG or WebP images are allowed");
  }

  await mkdir(UPLOADS_DIR, { recursive: true });

  const originalName = file.name || "upload";
  let buffer = Buffer.from(await file.arrayBuffer());
  let outMime = mimeType.startsWith("image/jpg") ? "image/jpeg" : mimeType;
  let ext = EXT_BY_MIME[outMime] ?? ".jpg";

  // Reject SVG even if mislabeled — sniff for markup.
  const head = buffer.subarray(0, Math.min(buffer.length, 256)).toString("utf8").trim().toLowerCase();
  if (head.startsWith("<svg") || head.includes("<!doctype svg") || head.includes("xmlns=\"http://www.w3.org/2000/svg\"")) {
    throw new Error("SVG uploads are not allowed");
  }

  try {
    const sharp = (await import("sharp")).default;
    const pipeline = sharp(buffer, { failOn: "error" }).rotate();
    const meta = await pipeline.metadata();
    if (meta.format === "png") {
      buffer = Buffer.from(await pipeline.png({ compressionLevel: 8 }).toBuffer());
      outMime = "image/png";
      ext = ".png";
    } else if (meta.format === "webp") {
      buffer = Buffer.from(await pipeline.webp({ quality: 90 }).toBuffer());
      outMime = "image/webp";
      ext = ".webp";
    } else if (meta.format === "jpeg" || meta.format === "jpg") {
      buffer = Buffer.from(await pipeline.jpeg({ quality: 90, mozjpeg: true }).toBuffer());
      outMime = "image/jpeg";
      ext = ".jpg";
    } else {
      throw new Error("Unsupported image format");
    }
  } catch (error) {
    if (error instanceof Error && (error.message === "Unsupported image format" || error.message.includes("SVG"))) {
      throw error;
    }
    // If sharp is unavailable, keep original bytes only for already-allowed MIME.
    const nameExt = extname(originalName).toLowerCase();
    if (![".jpg", ".jpeg", ".png", ".webp"].includes(nameExt) && !EXT_BY_MIME[mimeType]) {
      throw new Error("Could not process image");
    }
  }

  const filename = `${randomUUID()}${ext}`;
  await writeFile(join(UPLOADS_DIR, filename), buffer);

  return {
    filename,
    originalName,
    mimeType: outMime,
    sizeBytes: buffer.byteLength,
    url: `/uploads/${filename}`,
  };
}

/** Only allow enquiry photo URLs that point at our upload store. */
export function isSafeUploadUrl(url: string): boolean {
  return /^\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$/i.test(
    url,
  );
}

export function filterSafeUploadUrls(urls: string[] | undefined, max = 8): string[] {
  if (!urls?.length) return [];
  return urls.filter(isSafeUploadUrl).slice(0, max);
}
