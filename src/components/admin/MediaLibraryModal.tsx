import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type PickerMediaItem = {
  id: string;
  url: string;
  alt: string | null;
  originalName?: string;
};

type MediaLibraryModalProps = {
  open: boolean;
  onClose: () => void;
  media: PickerMediaItem[];
  title?: string;
  /** Currently selected URL (highlighted). */
  selectedUrl?: string | null;
  /** Single-select: picking closes the modal. */
  onSelect: (item: PickerMediaItem) => void;
  /** Optional multi-toggle mode (gallery). When set, Select keeps modal open. */
  multiSelectedUrls?: string[];
  onToggleMulti?: (item: PickerMediaItem) => void;
  /** Allow uploading from inside the modal (admin media API). */
  allowUpload?: boolean;
  onUploaded?: (items: PickerMediaItem[]) => void;
};

/**
 * Epic Northscapes–style media picker: modal with search + scrollable thumb grid,
 * optional upload tab. Avoids dumping the full library inline on every form.
 */
export function MediaLibraryModal({
  open,
  onClose,
  media,
  title = "Media library",
  selectedUrl,
  onSelect,
  multiSelectedUrls,
  onToggleMulti,
  allowUpload = true,
  onUploaded,
}: MediaLibraryModalProps) {
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<"library" | "upload">("library");
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setMode("library");
      setUploadError(null);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return media;
    return media.filter((m) => {
      const name = (m.originalName ?? "").toLowerCase();
      const alt = (m.alt ?? "").toLowerCase();
      const url = m.url.toLowerCase();
      return name.includes(q) || alt.includes(q) || url.includes(q);
    });
  }, [media, query]);

  async function uploadFiles(files: FileList | File[]) {
    const list = [...files].filter((f) => f.size > 0);
    if (!list.length) return;
    setUploading(true);
    setUploadError(null);
    try {
      const body = new FormData();
      for (const f of list) body.append("file", f);
      const res = await fetch("/api/media/upload", { method: "POST", body });
      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(err?.error ?? "Upload failed");
      }
      const data = (await res.json()) as { media: PickerMediaItem[] };
      onUploaded?.(data.media);
      if (data.media[0] && !onToggleMulti) {
        onSelect(data.media[0]);
        onClose();
      } else {
        setMode("library");
      }
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" aria-label="Close" onClick={onClose} />
      <div className="relative z-10 flex max-h-[min(90vh,880px)] w-full max-w-4xl flex-col overflow-hidden rounded-sm border border-border bg-background shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 className="font-display text-lg tracking-[-0.02em]">{title}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {onToggleMulti ? "Click to add or remove from the gallery." : "Click a photo to select it."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-sm border border-border hover:bg-surface-2"
            aria-label="Close library"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="flex gap-2 border-b border-border px-5 pt-3">
          {(["library", "upload"] as const).map((tab) => {
            if (tab === "upload" && !allowUpload) return null;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                className={cn(
                  "border-b-2 px-3 pb-2.5 text-[0.7rem] font-medium tracking-[0.14em] uppercase",
                  mode === tab ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {tab === "library" ? "Library" : "Upload new"}
              </button>
            );
          })}
        </div>

        {mode === "library" ? (
          <>
            <div className="border-b border-border px-5 py-3">
              <label className="relative block">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or alt text…"
                  className="w-full rounded-sm border border-border bg-surface py-2.5 pr-3 pl-10 text-sm outline-none focus:border-foreground"
                  autoFocus
                />
              </label>
              <p className="mt-2 text-xs text-muted-foreground">
                {filtered.length} of {media.length} photos
              </p>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              {media.length === 0 ? (
                <p className="text-sm text-muted-foreground">No photos yet. Switch to Upload new, or add files in Media.</p>
              ) : filtered.length === 0 ? (
                <p className="text-sm text-muted-foreground">No photos match “{query}”.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {filtered.map((m) => {
                    const selected = selectedUrl === m.url || multiSelectedUrls?.includes(m.url);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          if (onToggleMulti) onToggleMulti(m);
                          else {
                            onSelect(m);
                            onClose();
                          }
                        }}
                        className={cn(
                          "group relative aspect-[4/3] overflow-hidden rounded-sm border bg-surface-2 text-left",
                          selected ? "border-primary ring-2 ring-primary" : "border-border hover:border-foreground/40",
                        )}
                      >
                        <img src={m.url} alt={m.alt ?? m.originalName ?? ""} loading="lazy" className="size-full object-contain" />
                        {selected && (
                          <span className="absolute top-1.5 right-1.5 rounded-sm bg-primary px-1.5 py-0.5 text-[0.6rem] text-primary-foreground uppercase">
                            {onToggleMulti ? "In gallery" : "Selected"}
                          </span>
                        )}
                        <span className="absolute inset-x-0 bottom-0 truncate bg-black/55 px-2 py-1 text-[0.65rem] text-white opacity-0 transition group-hover:opacity-100">
                          {m.originalName || m.alt || "Photo"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            {onToggleMulti && (
              <footer className="flex justify-end gap-2 border-t border-border px-5 py-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[40px] items-center rounded-sm bg-primary px-4 text-[0.8rem] font-medium text-primary-foreground"
                >
                  Done
                </button>
              </footer>
            )}
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                void uploadFiles(e.dataTransfer.files);
              }}
              className={cn(
                "flex min-h-[14rem] flex-col items-center justify-center gap-3 rounded-sm border border-dashed px-6 py-10 text-center",
                dragOver ? "border-primary bg-primary/5" : "border-border bg-surface-2/40",
              )}
            >
              <Upload className="size-8 text-muted-foreground" />
              <p className="text-sm">Drop photos here, or choose files</p>
              <p className="text-xs text-muted-foreground">JPEG, PNG or WebP · max 12MB each</p>
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="mt-2 inline-flex min-h-[40px] items-center rounded-sm border border-border bg-background px-4 text-[0.8rem] font-medium hover:bg-surface-2 disabled:opacity-50"
              >
                {uploading ? "Uploading…" : "Choose files"}
              </button>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) void uploadFiles(e.target.files);
                }}
              />
            </div>
            {uploadError && <p className="mt-3 text-sm text-destructive">{uploadError}</p>}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
