import { randomUUID } from "node:crypto";
import { asc, count, desc, eq, like } from "drizzle-orm";
import { db } from "@/db";
import {
  businessSettings,
  enquiries,
  priceItems,
  quoteLines,
  quotes,
} from "@/db/schema";
import { lineTotalPence, suggestPriceItems, type PriceUnit } from "@/lib/money";

export type UpsertPriceItemInput = {
  id?: string | undefined;
  name: string;
  description?: string | undefined;
  unit: PriceUnit;
  unitAmountPence: number;
  serviceId?: string | null | undefined;
  active: boolean;
  sortOrder?: number | undefined;
};

export async function listPriceItems(opts?: { includeInactive?: boolean }) {
  if (opts?.includeInactive) {
    return db.select().from(priceItems).orderBy(asc(priceItems.sortOrder), asc(priceItems.name));
  }
  return db
    .select()
    .from(priceItems)
    .where(eq(priceItems.active, true))
    .orderBy(asc(priceItems.sortOrder), asc(priceItems.name));
}

export async function getPriceItem(id: string) {
  const [row] = await db.select().from(priceItems).where(eq(priceItems.id, id)).limit(1);
  return row ?? null;
}

export async function upsertPriceItem(input: UpsertPriceItemInput) {
  const now = new Date();
  if (input.id) {
    const [row] = await db
      .update(priceItems)
      .set({
        name: input.name.trim(),
        description: input.description?.trim() ?? "",
        unit: input.unit,
        unitAmountPence: Math.max(0, Math.round(input.unitAmountPence)),
        serviceId: input.serviceId ?? null,
        active: input.active,
        sortOrder: input.sortOrder ?? 0,
        updatedAt: now,
      })
      .where(eq(priceItems.id, input.id))
      .returning();
    return row;
  }
  const [maxSort] = await db.select({ n: count() }).from(priceItems);
  const [row] = await db
    .insert(priceItems)
    .values({
      id: randomUUID(),
      name: input.name.trim(),
      description: input.description?.trim() ?? "",
      unit: input.unit,
      unitAmountPence: Math.max(0, Math.round(input.unitAmountPence)),
      serviceId: input.serviceId ?? null,
      active: input.active,
      sortOrder: input.sortOrder ?? Number(maxSort?.n ?? 0),
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return row;
}

export async function deletePriceItem(id: string) {
  const used = await db.select({ id: quoteLines.id }).from(quoteLines).where(eq(quoteLines.priceItemId, id)).limit(1);
  if (used.length) {
    const [row] = await db
      .update(priceItems)
      .set({ active: false, updatedAt: new Date() })
      .where(eq(priceItems.id, id))
      .returning();
    return { mode: "deactivated" as const, item: row };
  }
  const [row] = await db.delete(priceItems).where(eq(priceItems.id, id)).returning();
  return { mode: "deleted" as const, item: row };
}

export type QuoteLineInput = {
  id?: string | undefined;
  priceItemId?: string | null | undefined;
  description: string;
  unit: PriceUnit;
  quantity: number;
  unitAmountPence: number;
};

export type UpsertQuoteInput = {
  id?: string | undefined;
  enquiryId?: string | null | undefined;
  status: "Draft" | "Ready";
  customerName: string;
  customerEmail?: string | null | undefined;
  customerPhone?: string | null | undefined;
  customerArea?: string | undefined;
  customerPostcode?: string | null | undefined;
  jobSummary?: string | undefined;
  intro?: string | undefined;
  notes?: string | undefined;
  validUntil?: string | null | undefined;
  lines: QuoteLineInput[];
};

async function nextQuoteNumber() {
  const year = new Date().getFullYear();
  const prefix = `Q-${year}-`;
  const rows = await db
    .select({ quoteNumber: quotes.quoteNumber })
    .from(quotes)
    .where(like(quotes.quoteNumber, `${prefix}%`))
    .orderBy(desc(quotes.quoteNumber))
    .limit(1);
  const last = rows[0]?.quoteNumber;
  const seq = last ? Number(last.slice(prefix.length)) : 0;
  const next = Number.isFinite(seq) ? seq + 1 : 1;
  return `${prefix}${String(next).padStart(4, "0")}`;
}

function normalizeLines(lines: QuoteLineInput[]) {
  return lines
    .map((line, index) => {
      const quantity = Math.max(1, Math.round(line.quantity || 1));
      const unitAmountPence = Math.max(0, Math.round(line.unitAmountPence || 0));
      return {
        id: line.id ?? randomUUID(),
        priceItemId: line.priceItemId ?? null,
        description: line.description.trim() || "Work item",
        unit: line.unit,
        quantity,
        unitAmountPence,
        lineTotalPence: lineTotalPence(quantity, unitAmountPence),
        sortOrder: index,
      };
    })
    .filter((line) => line.description.length > 0);
}

export async function listQuotes() {
  return db.select().from(quotes).orderBy(desc(quotes.createdAt));
}

export async function listQuotesForEnquiry(enquiryId: string) {
  return db.select().from(quotes).where(eq(quotes.enquiryId, enquiryId)).orderBy(desc(quotes.createdAt));
}

export async function getQuote(id: string) {
  const [quote] = await db.select().from(quotes).where(eq(quotes.id, id)).limit(1);
  if (!quote) return null;
  const lines = await db
    .select()
    .from(quoteLines)
    .where(eq(quoteLines.quoteId, id))
    .orderBy(asc(quoteLines.sortOrder));
  return { ...quote, lines };
}

export async function upsertQuote(input: UpsertQuoteInput) {
  const lines = normalizeLines(input.lines);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotalPence, 0);
  const now = new Date();
  const validUntil = input.validUntil ? new Date(input.validUntil) : null;

  if (input.id) {
    const [existing] = await db.select().from(quotes).where(eq(quotes.id, input.id)).limit(1);
    if (!existing) throw new Error("Quote not found");
    const [quote] = await db
      .update(quotes)
      .set({
        enquiryId: input.enquiryId ?? null,
        status: input.status,
        customerName: input.customerName.trim(),
        customerEmail: input.customerEmail?.trim() || null,
        customerPhone: input.customerPhone?.trim() || null,
        customerArea: input.customerArea?.trim() ?? "",
        customerPostcode: input.customerPostcode?.trim() || null,
        jobSummary: input.jobSummary?.trim() ?? "",
        intro: input.intro?.trim() ?? "",
        notes: input.notes?.trim() ?? "",
        validUntil,
        subtotalPence: subtotal,
        totalPence: subtotal,
        updatedAt: now,
      })
      .where(eq(quotes.id, input.id))
      .returning();

    await db.delete(quoteLines).where(eq(quoteLines.quoteId, input.id));
    if (lines.length) {
      await db.insert(quoteLines).values(lines.map((line) => ({ ...line, quoteId: input.id! })));
    }

    if (input.status === "Ready" && quote?.enquiryId) {
      await db
        .update(enquiries)
        .set({ status: "Quoted", updatedAt: now })
        .where(eq(enquiries.id, quote.enquiryId));
    }

    return getQuote(input.id);
  }

  const id = randomUUID();
  const quoteNumber = await nextQuoteNumber();
  await db.insert(quotes).values({
    id,
    quoteNumber,
    enquiryId: input.enquiryId ?? null,
    status: input.status,
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail?.trim() || null,
    customerPhone: input.customerPhone?.trim() || null,
    customerArea: input.customerArea?.trim() ?? "",
    customerPostcode: input.customerPostcode?.trim() || null,
    jobSummary: input.jobSummary?.trim() ?? "",
    intro: input.intro?.trim() ?? "",
    notes: input.notes?.trim() ?? "",
    validUntil,
    subtotalPence: subtotal,
    totalPence: subtotal,
    createdAt: now,
    updatedAt: now,
  });
  if (lines.length) {
    await db.insert(quoteLines).values(lines.map((line) => ({ ...line, quoteId: id })));
  }
  if (input.status === "Ready" && input.enquiryId) {
    await db.update(enquiries).set({ status: "Quoted", updatedAt: now }).where(eq(enquiries.id, input.enquiryId));
  }
  return getQuote(id);
}

export async function deleteQuote(id: string) {
  const [row] = await db.delete(quotes).where(eq(quotes.id, id)).returning();
  return row ?? null;
}

export async function createQuoteFromEnquiry(enquiryId: string) {
  const [enquiry] = await db.select().from(enquiries).where(eq(enquiries.id, enquiryId)).limit(1);
  if (!enquiry) throw new Error("Enquiry not found");

  const catalogue = await listPriceItems();
  const haystack = `${enquiry.serviceLabel ?? ""} ${enquiry.problem}`;
  const suggested = suggestPriceItems(haystack, catalogue, 6);

  const lines: QuoteLineInput[] =
    suggested.length > 0
      ? suggested.map((item) => ({
          priceItemId: item.id,
          description: item.name,
          unit: item.unit as PriceUnit,
          quantity: 1,
          unitAmountPence: item.unitAmountPence,
        }))
      : [
          {
            description: enquiry.serviceLabel?.trim() || enquiry.problem.slice(0, 120) || "Quoted work",
            unit: "job",
            quantity: 1,
            unitAmountPence: 0,
          },
        ];

  const valid = new Date();
  valid.setDate(valid.getDate() + 30);

  return upsertQuote({
    enquiryId: enquiry.id,
    status: "Draft",
    customerName: enquiry.name,
    customerEmail: enquiry.email,
    customerPhone: enquiry.phone,
    customerArea: enquiry.area || enquiry.town || "",
    customerPostcode: enquiry.postcode,
    jobSummary: enquiry.problem,
    intro:
      "Thank you for your enquiry. Please find a quotation for the work discussed below. Prices can be adjusted once the job is confirmed on site.",
    notes: "",
    validUntil: valid.toISOString(),
    lines,
  });
}

export async function getQuotePdfContext(id: string) {
  const quote = await getQuote(id);
  if (!quote) return null;
  const [business] = await db.select().from(businessSettings).where(eq(businessSettings.id, "default")).limit(1);
  return { quote, business: business ?? null };
}
