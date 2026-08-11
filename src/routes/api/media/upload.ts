import { createFileRoute } from "@tanstack/react-router";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

// Authenticated multipart upload endpoint used by the admin media library and
// editors ("file" fields, optionally repeated; optional "alt" text field).
export const Route = createFileRoute("/api/media/upload")({
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        const { requireAdminSession } = await import("@/lib/admin-guard");
        try {
          await requireAdminSession();
        } catch {
          return json({ error: "Unauthorized" }, 401);
        }

        let formData: FormData;
        try {
          formData = await request.formData();
        } catch {
          return json({ error: "Expected multipart/form-data" }, 400);
        }

        const files = formData.getAll("file").filter((f): f is File => f instanceof File && f.size > 0);
        if (!files.length) {
          return json({ error: "No file provided" }, 400);
        }

        const altValue = formData.get("alt");
        const alt = typeof altValue === "string" && altValue.trim() ? altValue.trim() : undefined;

        const { saveUploadedFile } = await import("@/lib/media.server");
        const { createMediaRecord } = await import("@/lib/content.server");

        const media = [];
        for (const file of files) {
          try {
            const saved = await saveUploadedFile(file);
            const record = await createMediaRecord({ ...saved, alt });
            media.push(record);
          } catch (error) {
            return json(
              { error: error instanceof Error ? error.message : "Upload failed" },
              400,
            );
          }
        }

        return json({ media });
      },
    },
  },
});
