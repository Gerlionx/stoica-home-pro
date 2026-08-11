/** Shared coverage helpers for the Areas page postcode checker and map outlines. */

export type CoverageBounds = {
  south: number;
  west: number;
  north: number;
  east: number;
};

export type CoverageArea = {
  id: string;
  name: string;
  priority: "Primary" | "Secondary" | "On request" | string;
  description: string;
  postcodePrefixes?: string | null;
  mapSouth?: string | null;
  mapWest?: string | null;
  mapNorth?: string | null;
  mapEast?: string | null;
};

export function parsePostcodePrefixes(raw: string | null | undefined): string[] {
  if (!raw?.trim()) return [];
  return raw
    .split(/[,;\s]+/)
    .map((p) => p.trim().toUpperCase())
    .filter(Boolean);
}

export function normalizeUkPostcode(input: string): string {
  return input.replace(/\s+/g, "").toUpperCase();
}

/** Extract outward code (e.g. AB15 from AB15 9XX / AB159XX). */
export function ukOutwardCode(input: string): string | null {
  const compact = normalizeUkPostcode(input);
  if (compact.length < 5 || compact.length > 7) return null;
  // Inward is always 3 chars (digit + 2 letters) for valid UK formats.
  if (!/^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(compact)) return null;
  return compact.slice(0, -3);
}

export function areaBounds(area: CoverageArea): CoverageBounds | null {
  const south = Number(area.mapSouth);
  const west = Number(area.mapWest);
  const north = Number(area.mapNorth);
  const east = Number(area.mapEast);
  if (![south, west, north, east].every(Number.isFinite)) return null;
  if (south >= north || west >= east) return null;
  return { south, west, north, east };
}

function priorityRank(priority: string) {
  if (priority === "Primary") return 0;
  if (priority === "Secondary") return 1;
  if (priority === "On request") return 2;
  return 3;
}

export type PostcodeCheckResult =
  | { status: "invalid"; message: string }
  | { status: "covered"; area: CoverageArea; outward: string; message: string }
  | { status: "on_request"; area: CoverageArea; outward: string; message: string }
  | { status: "outside"; outward: string; message: string };

export function checkPostcodeAgainstAreas(postcode: string, areas: CoverageArea[]): PostcodeCheckResult {
  const trimmed = postcode.trim();
  if (!trimmed) {
    return { status: "invalid", message: "Enter a UK postcode to check coverage." };
  }
  const outward = ukOutwardCode(trimmed);
  if (!outward) {
    return {
      status: "invalid",
      message: "That does not look like a full UK postcode. Try a format like AB15 9XX.",
    };
  }

  const matches = areas
    .filter((area) => parsePostcodePrefixes(area.postcodePrefixes).includes(outward))
    .sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority));

  const best = matches[0];
  if (!best) {
    return {
      status: "outside",
      outward,
      message:
        "That postcode is outside the usual coverage list. You can still send an enquiry — Alin will check whether travel to your area can be arranged.",
    };
  }

  const samePriority = matches.filter((a) => a.priority === best.priority);
  const placeLabel = samePriority.map((a) => a.name).join(" / ");

  if (best.priority === "On request") {
    return {
      status: "on_request",
      area: best,
      outward,
      message: `Services may be available around ${placeLabel} for ${outward}. Travel is confirmed at quotation — send an enquiry and Alin will confirm.`,
    };
  }

  return {
    status: "covered",
    area: best,
    outward,
    message: `Yes — services are available in ${placeLabel} for postcodes starting ${outward}.`,
  };
}
