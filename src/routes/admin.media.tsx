import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, Trash2, Upload, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import { deleteMediaFn, fetchMediaFn, fetchSiteSettingsAdminFn, updateMediaAltFn, updateSiteSettingsFn } from "@/lib/content";
import { normalizeImageFiles } from "@/lib/normalize-image";

export const Route = createFileRoute("/admin/media")({
  loader: async () => {
    const [media, siteSettings] = await Promise.all([fetchMediaFn(), fetchSiteSettingsAdminFn()]);
    return { media, siteSettings };
  },
  head: () => ({
    meta: [
      { title: "Media | Stoica Admin" },
      { name: "description", content: "Photo library." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Media | Stoica Admin" },
      { property: "og:description", content: "Photo library." },
    ],
  }),
  component: AdminMedia,
});

function AdminMedia() {
  const { media, siteSettings } = Route.useLoaderData();
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(media[0]?.id ?? null);
  const [uploading, setUploading] = useState(false);
  const [altDraft, setAltDraft] = useState("");
  const [ownerPhotoUrl, setOwnerPhotoUrl] = useState(siteSettings?.ownerPhotoUrl ?? "");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const item = media.find((m) => m.id === selectedId) ?? null;

  useEffect(() => {
    setOwnerPhotoUrl(siteSettings?.ownerPhotoUrl ?? "");
  }, [siteSettings?.ownerPhotoUrl]);

  useEffect(() => {
    if (item) setAltDraft(item.alt ?? "");
  }, [item?.id, item?.alt]);

  async function handleUpload(files: FileList | null) {
    if (!files || !files.length) return;
    setUploading(true);
    try {
      const normalized = await normalizeImageFiles(files);
      const formData = new FormData();
      normalized.forEach((file) => formData.append("file", file));
      const res = await fetch("/api/media/upload", { method: "POST", body: formData });
      const data = (await res.json()) as { media?: { id: string }[]; error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Upload failed.");
        return;
      }
      toast.success(`Uploaded ${data.media?.length ?? 0} photo(s).`);
      await router.invalidate();
      if (data.media?.[0]) setSelectedId(data.media[0].id);
    } catch {
      toast.error("Upload failed — check your connection and try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function saveAlt() {
    if (!item) return;
    try {
      await updateMediaAltFn({ data: { id: item.id, alt: altDraft } });
      toast.success("Alt text saved.");
      await router.invalidate();
    } catch {
      toast.error("Could not save alt text.");
    }
  }

  async function handleDelete() {
    if (!item) return;
    if (!window.confirm("Delete this photo from the library? This cannot be undone.")) return;
    const wasOwner = ownerPhotoUrl === item.url;
    try {
      await deleteMediaFn({ data: item.id });
      if (wasOwner) {
        await updateSiteSettingsFn({ data: { ownerPhotoUrl: null } });
        setOwnerPhotoUrl("");
      }
      toast.success("Photo deleted.");
      setSelectedId(null);
      await router.invalidate();
    } catch {
      toast.error("Could not delete this photo.");
    }
  }

  async function setAsOwnerPhoto() {
    if (!item) return;
    try {
      await updateSiteSettingsFn({ data: { ownerPhotoUrl: item.url } });
      setOwnerPhotoUrl(item.url);
      toast.success("Alin’s photo updated on the homepage and About page.");
      await router.invalidate();
    } catch {
      toast.error("Could not set Alin’s photo.");
    }
  }

  async function clearOwnerPhoto() {
    try {
      await updateSiteSettingsFn({ data: { ownerPhotoUrl: null } });
      setOwnerPhotoUrl("");
      toast.success("Reverted to the default portrait.");
      await router.invalidate();
    } catch {
      toast.error("Could not clear Alin’s photo.");
    }
  }

  async function copyUrl() {
    if (!item) return;
    try {
      await navigator.clipboard.writeText(item.url);
      toast.success("URL copied.");
    } catch {
      toast.error("Could not copy URL.");
    }
  }

  const isOwnerPhoto = Boolean(item && ownerPhotoUrl && item.url === ownerPhotoUrl);

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Media"
        subtitle={`${media.length} photo${media.length === 1 ? "" : "s"} in the library — upload, set Alin’s portrait, then pick photos inside Services and Projects editors.`}
        actions={
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              multiple
              className="hidden"
              onChange={(e) => void handleUpload(e.target.files)}
            />
            <AdminButton onClick={() => fileInputRef.current?.click()} disabled={uploading}>
              <Upload className="size-4" /> {uploading ? "Uploading…" : "Upload photos"}
            </AdminButton>
          </>
        }
      />

      <section className="mt-6 rounded-sm border border-border bg-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="eyebrow">Alin’s photo</p>
            <p className="mt-2 max-w-[52ch] text-sm text-muted-foreground">
              This portrait appears on the homepage and About page. Upload a photo below, select it, then click
              “Use as Alin’s photo”.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="media-frame size-20 shrink-0 overflow-hidden bg-surface-2">
              {ownerPhotoUrl ? (
                <img src={ownerPhotoUrl} alt="Current owner photo" className="size-full object-cover" />
              ) : (
                <div className="grid size-full place-items-center text-muted-foreground">
                  <UserRound className="size-7" />
                </div>
              )}
            </div>
            {ownerPhotoUrl && (
              <AdminButton variant="outline" onClick={() => void clearOwnerPhoto()}>
                Use default
              </AdminButton>
            )}
          </div>
        </div>
      </section>

      {media.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">No photos uploaded yet. Use “Upload photos” to add the first one.</p>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {media.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className={`media-frame relative aspect-square overflow-hidden bg-surface-2 ${selectedId === m.id ? "ring-2 ring-primary" : ""}`}
              >
                <img src={m.url} alt={m.alt ?? m.originalName} loading="lazy" className="size-full object-contain" />
                {ownerPhotoUrl === m.url && (
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-sm bg-primary px-1.5 py-0.5 text-[0.65rem] tracking-wide text-primary-foreground uppercase">
                    <Check className="size-3" /> Alin
                  </span>
                )}
              </button>
            ))}
          </div>

          {item && (
            <aside className="h-fit rounded-sm border border-border p-5 lg:sticky lg:top-24">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-lg tracking-[-0.02em]">Image details</h2>
                <button type="button" onClick={() => setSelectedId(null)} aria-label="Close">
                  <X className="size-4" />
                </button>
              </div>
              <div className="mt-4 overflow-hidden rounded-sm border border-border bg-surface-2">
                <img src={item.url} alt="" className="mx-auto max-h-[320px] w-full object-contain" />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Full image shown (not cropped). Phone photos are auto-rotated on upload.
              </p>
              <div className="mt-4 space-y-4">
                <Field label="File name">
                  <input className={inputClass} value={item.originalName} disabled />
                </Field>
                <Field label="Alt text" hint="Describe the photo for screen readers and SEO.">
                  <input
                    className={inputClass}
                    value={altDraft}
                    onChange={(e) => setAltDraft(e.target.value)}
                    placeholder="e.g. Alin Stoica at a finished job in Aberdeen"
                  />
                </Field>
                <Field label="Public URL">
                  <div className="flex gap-2">
                    <input className={inputClass} value={item.url} disabled />
                    <AdminButton variant="outline" onClick={() => void copyUrl()} aria-label="Copy URL">
                      <Copy className="size-4" />
                    </AdminButton>
                  </div>
                </Field>
              </div>
              <div className="mt-5 flex flex-col gap-2">
                <AdminButton onClick={() => void saveAlt()}>Save alt text</AdminButton>
                <AdminButton variant="outline" onClick={() => void setAsOwnerPhoto()} disabled={isOwnerPhoto}>
                  <UserRound className="size-4" />
                  {isOwnerPhoto ? "Already Alin’s photo" : "Use as Alin’s photo"}
                </AdminButton>
                <AdminButton variant="outline" onClick={() => void handleDelete()}>
                  <Trash2 className="size-4" /> Delete photo
                </AdminButton>
              </div>
            </aside>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
