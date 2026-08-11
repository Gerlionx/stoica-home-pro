import { useState } from "react";
import { Images, X } from "lucide-react";
import { assetKeyLabel, isBundledAssetKey, resolveAsset } from "@/lib/assets";
import { MediaLibraryModal, type PickerMediaItem } from "./MediaLibraryModal";

export type MediaItem = PickerMediaItem & { originalName?: string };

/** Shows the project's current cover + gallery (including starter/bundled keys). */
export function CurrentProjectImages({
  coverKey,
  galleryKeys,
  onSetCover,
  onRemoveFromGallery,
  onClearCover,
}: {
  coverKey: string;
  galleryKeys: string[];
  onSetCover: (key: string) => void;
  onRemoveFromGallery: (key: string) => void;
  onClearCover?: () => void;
}) {
  const uniqueGallery = galleryKeys.filter((k) => k && k !== coverKey);
  const hasCover = Boolean(coverKey.trim());

  if (!hasCover && uniqueGallery.length === 0) return null;

  return (
    <div className="rounded-sm border border-border bg-surface-2/40 p-4">
      <h3 className="text-sm font-medium">Currently used</h3>
      <p className="mt-1 text-xs text-muted-foreground">
        Starter example photos can be removed here. Use “Choose from library” to pick uploads without scrolling the full list on the page.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {hasCover && (
          <CurrentThumb imageKey={coverKey} badge="Cover" onRemove={onClearCover} removeLabel="Clear cover" />
        )}
        {uniqueGallery.map((key) => (
          <CurrentThumb
            key={key}
            imageKey={key}
            badge={isBundledAssetKey(key) ? "Starter" : undefined}
            onRemove={() => onRemoveFromGallery(key)}
            onMakeCover={() => onSetCover(key)}
          />
        ))}
      </div>
    </div>
  );
}

function CurrentThumb({
  imageKey,
  badge,
  onRemove,
  onMakeCover,
  removeLabel = "Remove",
}: {
  imageKey: string;
  badge?: string;
  onRemove?: (() => void) | undefined;
  onMakeCover?: (() => void) | undefined;
  removeLabel?: string;
}) {
  const src = resolveAsset(imageKey);
  const label = isBundledAssetKey(imageKey) ? assetKeyLabel(imageKey) : "Uploaded photo";

  return (
    <div className="relative">
      <div className="media-frame-fit aspect-square bg-surface-2">
        <img src={src} alt={label} className="media-frame-fit-img" />
      </div>
      {badge && (
        <span className="absolute bottom-1.5 left-1.5 rounded-sm bg-primary px-1.5 py-0.5 text-[0.6rem] text-primary-foreground uppercase">
          {badge}
        </span>
      )}
      <div className="mt-1.5 flex flex-wrap gap-1">
        {onMakeCover && (
          <button
            type="button"
            onClick={onMakeCover}
            className="text-[0.65rem] text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            Use as cover
          </button>
        )}
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-[0.65rem] text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            {removeLabel}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Epic Northscapes–style library entry: compact button opens a searchable modal
 * instead of dumping every photo inline on the form.
 */
export function MediaLibraryPicker({
  media,
  coverKey,
  galleryKeys,
  onPickCover,
  onToggleGallery,
  onLibraryGrow,
}: {
  media: MediaItem[];
  coverKey: string;
  galleryKeys: string[];
  onPickCover: (url: string) => void;
  onToggleGallery: (url: string) => void;
  onLibraryGrow?: (items: MediaItem[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"cover" | "gallery">("cover");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setMode("cover");
            setOpen(true);
          }}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border bg-surface px-4 text-[0.8rem] font-medium hover:bg-surface-2"
        >
          <Images className="size-4" />
          {coverKey && !isBundledAssetKey(coverKey) ? "Change cover from library" : "Choose cover from library"}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("gallery");
            setOpen(true);
          }}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border bg-surface px-4 text-[0.8rem] font-medium hover:bg-surface-2"
        >
          <Images className="size-4" />
          Manage gallery ({galleryKeys.length})
        </button>
      </div>
      <p className="text-xs text-muted-foreground">
        Opens a searchable photo grid (same pattern as Epic Northscapes). Upload is available inside the library.
      </p>

      <MediaLibraryModal
        open={open}
        onClose={() => setOpen(false)}
        media={media}
        title={mode === "cover" ? "Choose cover image" : "Manage gallery"}
        selectedUrl={mode === "cover" && !isBundledAssetKey(coverKey) ? coverKey : null}
        multiSelectedUrls={mode === "gallery" ? galleryKeys.filter((u) => !isBundledAssetKey(u)) : undefined}
        onSelect={(item) => {
          if (mode === "cover") onPickCover(item.url);
        }}
        onToggleMulti={mode === "gallery" ? (item) => onToggleGallery(item.url) : undefined}
        onUploaded={(items) => {
          onLibraryGrow?.(items);
          if (mode === "cover" && items[0]) {
            onPickCover(items[0].url);
          } else if (mode === "gallery") {
            for (const item of items) {
              if (!galleryKeys.includes(item.url)) onToggleGallery(item.url);
            }
          }
        }}
      />
    </div>
  );
}

/** @deprecated Prefer MediaLibraryPicker — kept so any leftover import still typechecks. */
export function MediaPickGrid(props: {
  media: MediaItem[];
  coverKey: string;
  galleryKeys: string[];
  onPickCover: (url: string) => void;
  onToggleGallery: (url: string) => void;
}) {
  return <MediaLibraryPicker {...props} />;
}

/** Single-slot homepage image — preview + modal library, not an inline dump. */
export function HomepageImageSlot({
  label,
  hint,
  value,
  fallbackSrc,
  media,
  onChange,
  onLibraryGrow,
}: {
  label: string;
  hint?: string;
  value: string | null | undefined;
  fallbackSrc: string;
  media: MediaItem[];
  onChange: (url: string | null) => void;
  onLibraryGrow?: (items: MediaItem[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [library, setLibrary] = useState(media);
  const preview = value || fallbackSrc;
  const usingCustom = Boolean(value);

  return (
    <div className="rounded-sm border border-border p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{label}</p>
          {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
          <p className="mt-1 text-[0.7rem] tracking-wide text-muted-foreground uppercase">
            {usingCustom ? "Custom upload" : "Default starter image"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {usingCustom && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
            >
              <X className="size-3" /> Reset to default
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-2 rounded-sm border border-border bg-surface px-3 text-[0.75rem] font-medium hover:bg-surface-2"
          >
            <Images className="size-3.5" />
            {usingCustom ? "Change from library" : "Choose from library"}
          </button>
        </div>
      </div>
      <div className="media-frame-fit aspect-[16/10] mt-3 max-w-md bg-surface-2">
        <img src={preview} alt={label} className="media-frame-fit-img" />
      </div>

      <MediaLibraryModal
        open={open}
        onClose={() => setOpen(false)}
        media={library}
        title={label}
        selectedUrl={value ?? null}
        onSelect={(item) => onChange(item.url)}
        onUploaded={(items) => {
          setLibrary((prev) => [...items, ...prev]);
          onLibraryGrow?.(items);
          if (items[0]) onChange(items[0].url);
        }}
      />
    </div>
  );
}
