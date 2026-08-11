import { cn } from "@/lib/utils";

type OwnerPortraitProps = {
  src: string;
  alt?: string;
  /** About page = larger; homepage / cards = a touch smaller. */
  size?: "lg" | "md";
  className?: string;
};

/**
 * Professional owner headshot presentation — circular frame, soft ring + shadow.
 * Avoids the harsh rectangular “ID photo” look of a studio shot on a cream page.
 * Crop keeps head + shoulders visible (not a tight face-only crop).
 */
export function OwnerPortrait({
  src,
  alt = "Alin Stoica",
  size = "lg",
  className,
}: OwnerPortraitProps) {
  return (
    <figure
      className={cn(
        "owner-portrait",
        size === "lg" ? "owner-portrait--lg" : "owner-portrait--md",
        className,
      )}
    >
      <div className="owner-portrait-aura" aria-hidden />
      <div className="owner-portrait-ring">
        <div className="owner-portrait-disc">
          <img src={src} alt={alt} loading="lazy" className="owner-portrait-img" />
        </div>
      </div>
    </figure>
  );
}
