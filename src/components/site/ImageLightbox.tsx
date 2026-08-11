import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

type LightboxContextValue = {
  images: string[];
  alts: string[];
  openAt: (index: number) => void;
};

const LightboxContext = createContext<LightboxContextValue | null>(null);

function useLightboxContext() {
  const ctx = useContext(LightboxContext);
  if (!ctx) throw new Error("Photo lightbox components must be used inside PhotoLightboxProvider");
  return ctx;
}

function uniqueImages(cover: string | undefined, gallery: string[]) {
  const list: string[] = [];
  for (const src of [cover, ...gallery]) {
    if (src && !list.includes(src)) list.push(src);
  }
  return list;
}

type PhotoLightboxProviderProps = {
  /** Cover / hero photo (optional). Always first in the enlarge sequence. */
  cover?: string;
  gallery?: string[];
  /** Caption under each enlarged photo (usually the page/project title). */
  caption?: string;
  alts?: string[];
  children: ReactNode;
};

/**
 * One shared enlarge experience for a page (hero + gallery).
 * Used on both Services and Our Work so enlarge looks identical.
 */
export function PhotoLightboxProvider({
  cover,
  gallery = [],
  caption,
  alts: altsProp,
  children,
}: PhotoLightboxProviderProps) {
  const images = useMemo(() => uniqueImages(cover, gallery), [cover, gallery]);
  const alts = useMemo(
    () => images.map((_, i) => altsProp?.[i] ?? caption ?? `Photo ${i + 1}`),
    [images, altsProp, caption],
  );

  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const titleId = useId();

  useEffect(() => setMounted(true), []);

  const openAt = useCallback(
    (i: number) => {
      if (!images.length) return;
      setIndex(Math.max(0, Math.min(i, images.length - 1)));
      setOpen(true);
    },
    [images.length],
  );

  const close = useCallback(() => setOpen(false), []);

  const prev = useCallback(() => {
    setIndex((i) => (i - 1 + images.length) % images.length);
  }, [images.length]);

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, prev, next]);

  const ctx = useMemo(() => ({ images, alts, openAt }), [images, alts, openAt]);

  const popup =
    mounted && open && images.length
      ? createPortal(
          <div className="lightbox-root" role="dialog" aria-modal="true" aria-labelledby={titleId}>
            <button type="button" className="lightbox-backdrop" aria-label="Close photo" onClick={close} />
            <div className="lightbox-stage">
              <p id={titleId} className="sr-only">
                Enlarged photo {index + 1} of {images.length}
              </p>

              <button type="button" className="lightbox-close" onClick={close} aria-label="Close">
                <X className="size-5" strokeWidth={1.75} />
              </button>

              {images.length > 1 && (
                <>
                  <button type="button" className="lightbox-nav lightbox-nav-prev" onClick={prev} aria-label="Previous photo">
                    <ChevronLeft className="size-7" strokeWidth={1.5} />
                  </button>
                  <button type="button" className="lightbox-nav lightbox-nav-next" onClick={next} aria-label="Next photo">
                    <ChevronRight className="size-7" strokeWidth={1.5} />
                  </button>
                </>
              )}

              <figure className="lightbox-figure">
                <div className="lightbox-frame">
                  <img
                    key={images[index]}
                    src={images[index]}
                    alt={alts[index] ?? `Photo ${index + 1}`}
                    className="lightbox-image"
                  />
                </div>
                <figcaption className="lightbox-caption">
                  <span className="tabular-nums">
                    {index + 1} / {images.length}
                  </span>
                  {alts[index] ? (
                    <>
                      <span className="lightbox-caption-sep" aria-hidden>
                        ·
                      </span>
                      <span className="lightbox-caption-alt">{alts[index]}</span>
                    </>
                  ) : null}
                </figcaption>
              </figure>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <LightboxContext.Provider value={ctx}>
      {children}
      {popup}
    </LightboxContext.Provider>
  );
}

/** Hero / cover thumb — opens the shared lightbox (same as Our Work). */
export function PhotoCover({
  src,
  alt,
  className,
  imgClassName,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const { images, openAt } = useLightboxContext();
  const index = Math.max(0, images.indexOf(src));

  return (
    <button
      type="button"
      onClick={() => openAt(index)}
      className={cn(
        "group relative inline-flex max-w-full cursor-zoom-in items-center justify-center overflow-hidden rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        className,
      )}
      aria-label={`Open enlarged photo: ${alt}`}
    >
      <img
        src={src}
        alt={alt}
        className={cn("media-frame-fit-img transition duration-500 ease-out group-hover:scale-[1.02]", imgClassName)}
      />
    </button>
  );
}

/** Masonry gallery thumbs — opens the shared lightbox at that photo. */
export function PhotoMasonry({
  className,
  /** If set, only these sources are shown as thumbs (defaults to all provider images). */
  sources,
}: {
  className?: string;
  sources?: string[];
}) {
  const { images, alts, openAt } = useLightboxContext();
  const thumbs = sources?.length ? sources : images;

  if (!thumbs.length) return null;

  return (
    <div className={cn("photo-masonry", className)}>
      {thumbs.map((src) => {
        const i = images.indexOf(src);
        const index = i >= 0 ? i : 0;
        return (
          <button
            key={`${src}-${index}`}
            type="button"
            onClick={() => openAt(index)}
            className="photo-masonry-item group relative block w-full cursor-zoom-in overflow-hidden rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={`Open enlarged photo ${index + 1} of ${images.length}`}
          >
            <img
              src={src}
              alt={alts[index] ?? ""}
              loading="lazy"
              className="photo-masonry-img transition duration-500 ease-out group-hover:scale-[1.02]"
            />
            <span className="pointer-events-none absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />
          </button>
        );
      })}
    </div>
  );
}

/** @deprecated Prefer PhotoLightboxProvider + PhotoCover / PhotoMasonry for shared enlarge. */
export function ImageLightbox({
  images,
  alts = [],
  className,
  children,
  thumbClassName,
  layout = "masonry",
}: {
  images: string[];
  alts?: string[];
  className?: string;
  children?: (openAt: (index: number) => void) => React.ReactNode;
  thumbClassName?: (index: number) => string | undefined;
  layout?: "masonry" | "grid";
}) {
  return (
    <PhotoLightboxProvider gallery={images} alts={alts}>
      <ImageLightboxInner className={className} children={children} thumbClassName={thumbClassName} layout={layout} />
    </PhotoLightboxProvider>
  );
}

function ImageLightboxInner({
  className,
  children,
  thumbClassName,
  layout,
}: {
  className?: string;
  children?: (openAt: (index: number) => void) => React.ReactNode;
  thumbClassName?: (index: number) => string | undefined;
  layout: "masonry" | "grid";
}) {
  const { images, alts, openAt } = useLightboxContext();

  if (children) return <>{children(openAt)}</>;

  if (layout === "masonry") {
    return (
      <div className={cn("photo-masonry", className)}>
        {images.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            onClick={() => openAt(i)}
            className={cn(
              "photo-masonry-item group relative block w-full cursor-zoom-in overflow-hidden rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              thumbClassName?.(i),
            )}
            aria-label={`Open enlarged photo ${i + 1} of ${images.length}`}
          >
            <img
              src={src}
              alt={alts[i] ?? ""}
              loading="lazy"
              className="photo-masonry-img transition duration-500 ease-out group-hover:scale-[1.02]"
            />
            <span className="pointer-events-none absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {images.map((src, i) => (
        <button
          key={`${src}-${i}`}
          type="button"
          onClick={() => openAt(i)}
          className={cn(
            "group relative block w-full cursor-zoom-in overflow-hidden rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            thumbClassName?.(i),
          )}
          aria-label={`Open enlarged photo ${i + 1} of ${images.length}`}
        >
          <img
            src={src}
            alt={alts[i] ?? ""}
            loading="lazy"
            className="photo-masonry-img transition duration-500 ease-out group-hover:scale-[1.02]"
          />
        </button>
      ))}
    </div>
  );
}

/** Standalone single image — still uses the same lightbox chrome as Our Work. */
export function EnlargeableImage({
  src,
  alt,
  className,
  imgClassName,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <PhotoLightboxProvider cover={src} caption={alt}>
      <PhotoCover src={src} alt={alt} className={className} imgClassName={imgClassName} />
    </PhotoLightboxProvider>
  );
}
