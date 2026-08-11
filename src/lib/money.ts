export type PriceUnit = "job" | "hour" | "item" | "metre";

export function poundsToPence(pounds: number): number {
  if (!Number.isFinite(pounds)) return 0;
  return Math.round(pounds * 100);
}

export function penceToPoundsInput(pence: number): string {
  return (Math.max(0, pence) / 100).toFixed(2);
}

export function parsePoundsInput(raw: string): number {
  const cleaned = raw.replace(/£/g, "").trim();
  if (!cleaned) return 0;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < 0) return 0;
  return poundsToPence(value);
}

export function formatGbp(pence: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format((pence || 0) / 100);
}

export function lineTotalPence(quantity: number, unitAmountPence: number): number {
  const qty = Number.isFinite(quantity) ? Math.max(0, Math.round(quantity)) : 0;
  const unit = Number.isFinite(unitAmountPence) ? Math.max(0, Math.round(unitAmountPence)) : 0;
  return qty * unit;
}

export function unitLabel(unit: PriceUnit | string): string {
  switch (unit) {
    case "hour":
      return "per hour";
    case "item":
      return "per item";
    case "metre":
      return "per metre";
    default:
      return "per job";
  }
}

/** Suggest price-book matches from enquiry free text (service labels + problem). */
export function suggestPriceItems<T extends { id: string; name: string; description?: string | null }>(
  haystack: string,
  items: T[],
  limit = 6,
): T[] {
  const tokens = haystack
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);
  if (!tokens.length || !items.length) return [];

  const scored = items
    .map((item) => {
      const blob = `${item.name} ${item.description ?? ""}`.toLowerCase();
      let score = 0;
      for (const token of tokens) {
        if (blob.includes(token)) score += token.length >= 5 ? 2 : 1;
      }
      if (blob && haystack.toLowerCase().includes(item.name.toLowerCase())) score += 5;
      return { item, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((row) => row.item);
}
