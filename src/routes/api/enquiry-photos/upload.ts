import { createFileRoute } from "@tanstack/react-router";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_FILES_PER_REQUEST = 8;

// Public, unauthenticated upload endpoint used by the quote-request flow so
// customers can attach photos of the problem before an account/session exists.
// Deliberately does NOT create a media_assets record (those are admin-curated
// content images) — it just persists the file and returns its public URL for
// the enquiry's photoUrls field.
export const Route = createFileRoute("/api/enquiry-photos/upload")({
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        let formData: FormData;
        try {
          formData = await request.formData();
        } catch {
          return json({ error: "Expected multipart/form-data" }, 400);
        }

        const files = formData
          .getAll("file")
          .filter((f): f is File => f instanceof File && f.size > 0)
          .slice(0, MAX_FILES_PER_REQUEST);

        if (!files.length) {
          return json({ error: "No file provided" }, 400);
        }

        for (const file of files) {
          if (file.size > MAX_FILE_BYTES) {
            return json({ error: `${file.name} is too large (max 10MB)` }, 400);
          }
          if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
            return json({ error: `${file.name} must be a photo (jpg, png or webp)` }, 400);
          }
        }

        const { saveUploadedFile } = await import("@/lib/media.server");
        const urls: string[] = [];
        for (const file of files) {
          try {
            const saved = await saveUploadedFile(file, { maxBytes: MAX_FILE_BYTES });
            urls.push(saved.url);
          } catch (error) {
            return json(
              { error: error instanceof Error ? error.message : "Upload failed" },
              400,
            );
          }
        }

        return json({ urls });
      },
    },
  },
});
