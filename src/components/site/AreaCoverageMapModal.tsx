import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { CoverageArea, CoverageBounds } from "@/lib/coverage";
import { areaBounds } from "@/lib/coverage";

type AreaCoverageMapModalProps = {
  area: CoverageArea;
  onClose: () => void;
};

export function AreaCoverageMapModal({ area, onClose }: AreaCoverageMapModalProps) {
  const bounds = areaBounds(area);
  const titleId = useId();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-foreground/45 p-0 sm:items-center sm:p-6" role="presentation">
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close map" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-[1] flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-sm border border-border bg-background shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div>
            <p className="eyebrow">{area.priority}</p>
            <h2 id={titleId} className="mt-1 font-display text-[1.35rem] tracking-[-0.02em]">
              {area.name}
            </h2>
            {area.description ? (
              <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">{area.description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-sm border border-border text-muted-foreground hover:text-foreground"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="min-h-[280px] flex-1 bg-surface-2 p-4 sm:p-5">
          {bounds ? (
            <AreaOutlineMap areaName={area.name} bounds={bounds} />
          ) : (
            <div className="flex h-[280px] items-center justify-center border border-dashed border-border px-6 text-center text-sm text-muted-foreground">
              A map outline has not been set for this area yet.
            </div>
          )}
          <p className="mt-3 text-xs text-muted-foreground">
            Approximate coverage outline for guidance only — not a hard boundary. Send your postcode with an enquiry if
            you are unsure.
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function AreaOutlineMap({ areaName, bounds }: { areaName: string; bounds: CoverageBounds }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;

    async function mount() {
      const L = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !containerRef.current) return;

      map = L.map(containerRef.current, {
        scrollWheelZoom: false,
        attributionControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18,
      }).addTo(map);

      const rectangle = L.rectangle(
        [
          [bounds.south, bounds.west],
          [bounds.north, bounds.east],
        ],
        {
          color: "#7a5c3e",
          weight: 2,
          fillColor: "#b08a5e",
          fillOpacity: 0.28,
        },
      ).addTo(map);

      map.fitBounds(rectangle.getBounds(), { padding: [28, 28] });
      // Leaflet needs a tick after dialog layout to size correctly.
      requestAnimationFrame(() => map?.invalidateSize());
    }

    void mount();

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [areaName, bounds.east, bounds.north, bounds.south, bounds.west]);

  return (
    <div
      ref={containerRef}
      className="h-[min(52vh,420px)] w-full overflow-hidden border border-border"
      role="img"
      aria-label={`Approximate coverage map for ${areaName}`}
    />
  );
}
