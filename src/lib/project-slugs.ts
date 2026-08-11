/** Old prototype/seed slugs → clean public URLs. Keep forever so bookmarks and Google don’t 404. */
export const PROJECT_SLUG_ALIASES: Record<string, string> = {
  "ethernet-installation-example": "cat6-home-office-connection",
  "pergola-assembly-example": "flat-pack-pergola",
  "tv-mounting-example": "tv-mounting-cable-management",
  "garden-office-connectivity-example": "garden-office-connectivity",
  "shelving-example": "property-repairs-maintenance",
  "home-painting-example": "living-room-refresh",
};

export function resolveProjectSlug(slug: string): string {
  return PROJECT_SLUG_ALIASES[slug] ?? slug;
}
