import { createFileRoute } from "@tanstack/react-router";

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
};

// Serves files persisted by the admin media uploader (see src/lib/media.server.ts)
// at the stable public path /uploads/<filename>, with basic path-traversal guards.
export const Route = createFileRoute("/uploads/$")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        const { readFile, stat } = await import("node:fs/promises");
        const { join, normalize, extname, sep } = await import("node:path");
        const { UPLOADS_DIR } = await import("@/lib/media.server");

        const url = new URL(request.url);
        const prefix = "/uploads/";
        const raw = url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : "";

        let decoded: string;
        try {
          decoded = decodeURIComponent(raw);
        } catch {
          return new Response("Not found", { status: 404 });
        }

        const normalized = normalize(decoded);
        if (!normalized || normalized.includes("..") || normalized.startsWith(sep)) {
          return new Response("Not found", { status: 404 });
        }

        const filePath = join(UPLOADS_DIR, normalized);
        if (!filePath.startsWith(UPLOADS_DIR)) {
          return new Response("Not found", { status: 404 });
        }

        try {
          const info = await stat(filePath);
          if (!info.isFile()) return new Response("Not found", { status: 404 });
          const data = await readFile(filePath);
          const contentType = MIME_TYPES[extname(filePath).toLowerCase()] ?? "application/octet-stream";
          return new Response(new Uint8Array(data), {
            status: 200,
            headers: {
              "content-type": contentType,
              "cache-control": "public, max-age=31536000, immutable",
              "content-length": String(info.size),
            },
          });
        } catch {
          return new Response("Not found", { status: 404 });
        }
      },
    },
  },
});
