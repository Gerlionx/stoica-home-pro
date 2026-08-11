/**
 * Automated smoke tests for prices / quotes helpers (no browser).
 * Usage: bun --env-file=.env run scripts/test-quotes-flow.ts
 */
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { enquiries, priceItems, quoteLines, quotes } from "../src/db/schema";
import {
  createQuoteFromEnquiry,
  deletePriceItem,
  deleteQuote,
  getQuote,
  getQuotePdfContext,
  listPriceItems,
  upsertPriceItem,
  upsertQuote,
} from "../src/lib/quotes.server";
import { formatGbp, lineTotalPence, parsePoundsInput, suggestPriceItems } from "../src/lib/money";
import { pdf } from "@react-pdf/renderer";
import { QuotePdfDocument } from "../src/lib/quote-pdf";

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) throw new Error(message);
}

async function main() {
  console.log("1) money helpers");
  assert(parsePoundsInput("12.50") === 1250, "parse pounds");
  assert(lineTotalPence(3, 1250) === 3750, "line total");
  assert(formatGbp(3750) === "£37.50", "format gbp");
  assert(
    suggestPriceItems("wifi garden office", [
      { id: "1", name: "Garden office internet" },
      { id: "2", name: "Painting" },
    ]).map((i) => i.id)[0] === "1",
    "suggest match",
  );

  console.log("2) price CRUD");
  const created = await upsertPriceItem({
    name: `Test TV mount ${randomUUID().slice(0, 8)}`,
    description: "Automated test item",
    unit: "job",
    unitAmountPence: 8500,
    active: true,
  });
  assert(created?.id, "price created");
  const listed = await listPriceItems({ includeInactive: true });
  assert(listed.some((p) => p.id === created!.id), "price listed");

  console.log("3) enquiry + quote from enquiry");
  const enquiryId = randomUUID();
  await db.insert(enquiries).values({
    id: enquiryId,
    name: "Quote Test Customer",
    problem: "Need a TV wall mount and tidy cables in the living room.",
    area: "Cults",
    postcode: "AB15 9XX",
    town: "Cults",
    email: "quote-test@example.com",
    phone: "07123456789",
    preferredContact: "Email",
    status: "Quote needed",
    serviceLabel: "TV wall mounting",
    receivedLabel: "Test",
    notes: null,
    photoUrls: [],
  });

  const quote = await createQuoteFromEnquiry(enquiryId);
  assert(quote?.id, "quote created");
  assert(quote!.customerName === "Quote Test Customer", "customer snapshot");
  assert(quote!.lines.length >= 1, "has lines");

  const priced = await upsertQuote({
    id: quote!.id,
    enquiryId,
    status: "Ready",
    customerName: quote!.customerName,
    customerEmail: quote!.customerEmail,
    customerPhone: quote!.customerPhone,
    customerArea: quote!.customerArea,
    customerPostcode: quote!.customerPostcode,
    jobSummary: quote!.jobSummary,
    intro: quote!.intro,
    notes: "Test notes",
    validUntil: new Date(Date.now() + 86400000 * 14).toISOString(),
    lines: [
      {
        priceItemId: created!.id,
        description: created!.name,
        unit: "job",
        quantity: 1,
        unitAmountPence: 8500,
      },
      {
        description: "Cable tidy",
        unit: "job",
        quantity: 1,
        unitAmountPence: 2500,
      },
    ],
  });
  assert(priced?.totalPence === 11000, `total expected 11000 got ${priced?.totalPence}`);
  assert(priced?.status === "Ready", "ready status");

  const [enquiry] = await db.select().from(enquiries).where(eq(enquiries.id, enquiryId)).limit(1);
  assert(enquiry?.status === "Quoted", "enquiry marked Quoted");

  console.log("4) PDF render");
  const ctx = await getQuotePdfContext(priced!.id);
  assert(ctx, "pdf context");
  const blob = await pdf(
    QuotePdfDocument({
      model: {
        quoteNumber: ctx!.quote.quoteNumber,
        status: ctx!.quote.status,
        createdAt: ctx!.quote.createdAt,
        validUntil: ctx!.quote.validUntil,
        customerName: ctx!.quote.customerName,
        customerEmail: ctx!.quote.customerEmail,
        customerPhone: ctx!.quote.customerPhone,
        customerArea: ctx!.quote.customerArea,
        customerPostcode: ctx!.quote.customerPostcode,
        jobSummary: ctx!.quote.jobSummary,
        intro: ctx!.quote.intro,
        notes: ctx!.quote.notes,
        totalPence: ctx!.quote.totalPence,
        lines: ctx!.quote.lines,
        business: ctx!.business
          ? {
              name: ctx!.business.name,
              ownerName: ctx!.business.ownerName,
              phoneLabel: ctx!.business.phoneLabel,
              email: ctx!.business.email,
              addressLine1: ctx!.business.addressLine1,
              addressCity: ctx!.business.addressCity,
              addressPostcode: ctx!.business.addressPostcode,
            }
          : null,
      },
    }),
  ).toBlob();
  const bytes = Buffer.from(await blob.arrayBuffer());
  assert(bytes.subarray(0, 4).toString() === "%PDF", "pdf magic bytes");
  assert(bytes.length > 500, "pdf has content");

  console.log("5) cleanup");
  await deleteQuote(priced!.id);
  await db.delete(enquiries).where(eq(enquiries.id, enquiryId));
  await deletePriceItem(created!.id);
  // ensure leftover quote_lines gone via cascade
  const leftoverLines = await db.select().from(quoteLines).where(eq(quoteLines.priceItemId, created!.id)).limit(1);
  assert(leftoverLines.length === 0, "no leftover lines");
  const leftoverPrice = await db.select().from(priceItems).where(eq(priceItems.id, created!.id)).limit(1);
  assert(leftoverPrice.length === 0, "price removed");

  console.log("ALL QUOTE FLOW TESTS PASSED");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
