import { useEffect, useRef } from "react";

type LocationMapProps = {
  lat: string;
  lng: string;
  label: string;
  className?: string;
  /** Degrees of padding around the pin. Contact uses a tight street view; coverage uses a wider region. */
  delta?: number;
  aspectClassName?: string;
};

/** Leaflet + OSM tiles — no API key, no cross-origin embed chrome or missing i18n strings. */
export function LocationMap({
  lat,
  lng,
  label,
  className,
  delta = 0.008,
  aspectClassName = "aspect-[16/10] min-h-[240px]",
}: LocationMapProps) {
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  return (
    <div className={className}>
      <div className={`media-frame relative overflow-hidden border border-border ${aspectClassName}`}>
        <PinMap latitude={latitude} longitude={longitude} label={label} delta={delta} />
      </div>
    </div>
  );
}

function PinMap({
  latitude,
  longitude,
  label,
  delta,
}: {
  latitude: number;
  longitude: number;
  label: string;
  delta: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;

    async function mount() {
      const L = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !containerRef.current) return;

      // Default marker icons break under Vite bundling unless pointed at CDN assets.
      const iconRetinaUrl = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png";
      const iconUrl = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png";
      const shadowUrl = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png";
      L.Icon.Default.mergeOptions({ iconRetinaUrl, iconUrl, shadowUrl });

      map = L.map(containerRef.current, {
        scrollWheelZoom: false,
        attributionControl: true,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      L.marker([latitude, longitude], { title: label, alt: label }).addTo(map);

      map.fitBounds(
        [
          [latitude - delta, longitude - delta],
          [latitude + delta, longitude + delta],
        ],
        { padding: [20, 20] },
      );
      requestAnimationFrame(() => map?.invalidateSize());
    }

    void mount();
    return () => {
      cancelled = true;
      map?.remove();
      map = null;
    };
  }, [latitude, longitude, label, delta]);

  return <div ref={containerRef} className="absolute inset-0 z-0 grayscale-[15%]" role="img" aria-label={`Map showing ${label}`} />;
}

/** Wider regional view for the Areas page — Aberdeen and nearby towns. */
export function CoverageMap({
  lat,
  lng,
  label,
  className,
}: {
  lat: string;
  lng: string;
  label: string;
  className?: string;
}) {
  return (
    <LocationMap
      lat={lat}
      lng={lng}
      label={label}
      className={className}
      delta={0.18}
      aspectClassName="aspect-[16/9] min-h-[320px] md:min-h-[420px]"
    />
  );
}

export function formatBusinessAddress(parts: {
  addressLine1?: string | null | undefined;
  addressCity?: string | null | undefined;
  addressPostcode?: string | null | undefined;
  addressCountry?: string | null | undefined;
}) {
  return [parts.addressLine1, parts.addressCity, parts.addressPostcode, parts.addressCountry]
    .map((p) => p?.trim())
    .filter(Boolean)
    .join(", ");
}
