import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import { deleteQuoteFn, fetchAllPriceItemsFn, fetchQuoteFn, upsertQuoteFn } from "@/lib/content";
import { formatGbp, lineTotalPence, parsePoundsInput, penceToPoundsInput, unitLabel, type PriceUnit } from "@/lib/money";

export const Route = createFileRoute("/admin/quotes/$id")({
  loader: async ({ params }) => {
    const [quote, prices] = await Promise.all([fetchQuoteFn({ data: params.id }), fetchAllPriceItemsFn()]);
    if (!quote) throw notFound();
    return { quote, prices: prices.filter((p) => p.active) };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.quote.quoteNumber} | Stoica Admin` : "Quote | Stoica Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  notFoundComponent: () => (
    <AdminLayout>
      <p className="text-muted-foreground">That quote could not be found.</p>
    </AdminLayout>
  ),
  component: QuoteEditor,
});

type DraftLine = {
  key: string;
  priceItemId: string | null;
  description: string;
  unit: PriceUnit;
  quantity: number;
  unitAmount: string;
};

function QuoteEditor() {
  const { quote, prices } = Route.useLoaderData();
  const router = useRouter();
  const [customerName, setCustomerName] = useState(quote.customerName);
  const [customerEmail, setCustomerEmail] = useState(quote.customerEmail ?? "");
  const [customerPhone, setCustomerPhone] = useState(quote.customerPhone ?? "");
  const [customerArea, setCustomerArea] = useState(quote.customerArea);
  const [customerPostcode, setCustomerPostcode] = useState(quote.customerPostcode ?? "");
  const [jobSummary, setJobSummary] = useState(quote.jobSummary);
  const [intro, setIntro] = useState(quote.intro);
  const [notes, setNotes] = useState(quote.notes);
  const [validUntil, setValidUntil] = useState(
    quote.validUntil ? new Date(quote.validUntil).toISOString().slice(0, 10) : "",
  );
  const [status, setStatus] = useState<"Draft" | "Ready">(quote.status);
  const [lines, setLines] = useState<DraftLine[]>(
    quote.lines.map((line) => ({
      key: line.id,
      priceItemId: line.priceItemId,
      description: line.description,
      unit: line.unit,
      quantity: line.quantity,
      unitAmount: penceToPoundsInput(line.unitAmountPence),
    })),
  );
  const [saving, setSaving] = useState(false);
  const [catalogueId, setCatalogueId] = useState("");

  const computedLines = useMemo(
    () =>
      lines.map((line) => {
        const unitAmountPence = parsePoundsInput(line.unitAmount);
        return {
          ...line,
          unitAmountPence,
          lineTotalPence: lineTotalPence(line.quantity, unitAmountPence),
        };
      }),
    [lines],
  );
  const totalPence = computedLines.reduce((sum, line) => sum + line.lineTotalPence, 0);

  function updateLine(key: string, patch: Partial<DraftLine>) {
    setLines((prev) => prev.map((line) => (line.key === key ? { ...line, ...patch } : line)));
  }

  function addBlankLine() {
    setLines((prev) => [
      ...prev,
      {
        key: crypto.randomUUID(),
        priceItemId: null,
        description: "",
        unit: "job",
        quantity: 1,
        unitAmount: "0.00",
      },
    ]);
  }

  function addFromCatalogue() {
    const item = prices.find((p) => p.id === catalogueId);
    if (!item) {
      toast.error("Choose a price from the catalogue.");
      return;
    }
    setLines((prev) => [
      ...prev,
      {
        key: crypto.randomUUID(),
        priceItemId: item.id,
        description: item.name,
        unit: item.unit,
        quantity: 1,
        unitAmount: penceToPoundsInput(item.unitAmountPence),
      },
    ]);
    setCatalogueId("");
  }

  function removeLine(key: string) {
    setLines((prev) => (prev.length <= 1 ? prev : prev.filter((line) => line.key !== key)));
  }

  async function save(nextStatus: "Draft" | "Ready" = status) {
    if (!customerName.trim()) {
      toast.error("Customer name is required.");
      return;
    }
    if (!computedLines.some((line) => line.description.trim())) {
      toast.error("Add at least one line item.");
      return;
    }
    setSaving(true);
    try {
      const saved = await upsertQuoteFn({
        data: {
          id: quote.id,
          enquiryId: quote.enquiryId,
          status: nextStatus,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim() || null,
          customerPhone: customerPhone.trim() || null,
          customerArea: customerArea.trim(),
          customerPostcode: customerPostcode.trim() || null,
          jobSummary: jobSummary.trim(),
          intro: intro.trim(),
          notes: notes.trim(),
          validUntil: validUntil ? new Date(`${validUntil}T12:00:00`).toISOString() : null,
          lines: computedLines
            .filter((line) => line.description.trim())
            .map((line) => ({
              priceItemId: line.priceItemId,
              description: line.description.trim(),
              unit: line.unit,
              quantity: Math.max(1, line.quantity),
              unitAmountPence: line.unitAmountPence,
            })),
        },
      });
      setStatus(nextStatus);
      toast.success(nextStatus === "Ready" ? "Quote marked ready." : "Quote saved.");
      await router.invalidate();
      return saved;
    } catch {
      toast.error("Could not save this quote.");
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function downloadPdf() {
    const saved = await save(status);
    if (!saved) return;
    window.open(`/api/quotes/${quote.id}/pdf`, "_blank", "noopener,noreferrer");
  }

  async function removeQuote() {
    if (!confirm(`Delete ${quote.quoteNumber}? This cannot be undone.`)) return;
    try {
      await deleteQuoteFn({ data: { id: quote.id } });
      toast.success("Quote deleted.");
      await router.navigate({ to: "/admin/quotes" });
    } catch {
      toast.error("Could not delete this quote.");
    }
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title={quote.quoteNumber}
        subtitle={quote.enquiryId ? `Linked to enquiry · ${status}` : status}
        actions={
          <>
            <AdminButton variant="outline" onClick={() => void save("Draft")} disabled={saving}>
              {saving ? "Saving…" : "Save draft"}
            </AdminButton>
            <AdminButton onClick={() => void save("Ready")} disabled={saving}>
              Mark ready
            </AdminButton>
            <AdminButton variant="outline" onClick={() => void downloadPdf()} disabled={saving}>
              Download PDF
            </AdminButton>
          </>
        }
      />

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Customer</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Name">
                <input className={inputClass} value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
              </Field>
              <Field label="Phone">
                <input className={inputClass} value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
              </Field>
              <Field label="Email">
                <input className={inputClass} value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />
              </Field>
              <Field label="Area">
                <input className={inputClass} value={customerArea} onChange={(e) => setCustomerArea(e.target.value)} />
              </Field>
              <Field label="Postcode">
                <input className={inputClass} value={customerPostcode} onChange={(e) => setCustomerPostcode(e.target.value)} />
              </Field>
              <Field label="Valid until">
                <input type="date" className={inputClass} value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
              </Field>
            </div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Job details</h2>
            <div className="mt-4 space-y-4">
              <Field label="Introduction (shown on quote)">
                <textarea rows={3} className={`${inputClass} resize-none`} value={intro} onChange={(e) => setIntro(e.target.value)} />
              </Field>
              <Field label="Job summary">
                <textarea rows={4} className={`${inputClass} resize-none`} value={jobSummary} onChange={(e) => setJobSummary(e.target.value)} />
              </Field>
              <Field label="Internal / customer notes">
                <textarea rows={3} className={`${inputClass} resize-none`} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </Field>
            </div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-display text-lg tracking-[-0.02em]">Line items</h2>
              <div className="flex flex-wrap gap-2">
                <select className={`${inputClass} w-56`} value={catalogueId} onChange={(e) => setCatalogueId(e.target.value)}>
                  <option value="">Add from price book…</option>
                  {prices.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatGbp(p.unitAmountPence)}
                    </option>
                  ))}
                </select>
                <AdminButton variant="outline" onClick={addFromCatalogue}>
                  Add
                </AdminButton>
                <AdminButton variant="outline" onClick={addBlankLine}>
                  Custom line
                </AdminButton>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {computedLines.map((line) => (
                <div key={line.key} className="grid gap-3 rounded-sm border border-border p-3 lg:grid-cols-[1.4fr_7rem_5rem_7rem_6rem_auto]">
                  <input
                    className={inputClass}
                    value={line.description}
                    onChange={(e) => updateLine(line.key, { description: e.target.value })}
                    placeholder="Description"
                  />
                  <select
                    className={inputClass}
                    value={line.unit}
                    onChange={(e) => updateLine(line.key, { unit: e.target.value as PriceUnit })}
                  >
                    <option value="job">Job</option>
                    <option value="hour">Hour</option>
                    <option value="item">Item</option>
                    <option value="metre">Metre</option>
                  </select>
                  <input
                    className={inputClass}
                    type="number"
                    min={1}
                    value={line.quantity}
                    onChange={(e) => updateLine(line.key, { quantity: Math.max(1, Number(e.target.value) || 1) })}
                  />
                  <input
                    className={inputClass}
                    value={line.unitAmount}
                    onChange={(e) => updateLine(line.key, { unitAmount: e.target.value })}
                    inputMode="decimal"
                  />
                  <p className="flex items-center text-sm font-medium">{formatGbp(line.lineTotalPence)}</p>
                  <button type="button" className="text-sm text-muted-foreground underline underline-offset-4" onClick={() => removeLine(line.key)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-4 text-right font-display text-2xl tracking-[-0.03em]">Total {formatGbp(totalPence)}</p>
            {prices.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Price book is empty. You can still type custom lines, or{" "}
                <Link to="/admin/prices" className="underline underline-offset-4">
                  add prices
                </Link>{" "}
                for faster quoting later.
              </p>
            ) : null}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-sm border border-border bg-surface p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">On-page preview</h2>
            <p className="mt-1 text-xs text-muted-foreground">What the quotation document covers — download PDF for the printable version.</p>
            <div className="mt-5 border border-border bg-background p-5 text-sm">
              <p className="eyebrow">{quote.quoteNumber}</p>
              <p className="mt-2 font-display text-xl tracking-[-0.02em]">Quotation for {customerName || "Customer"}</p>
              <p className="mt-2 text-muted-foreground">{[customerArea, customerPostcode].filter(Boolean).join(" · ") || "Area not set"}</p>
              {intro ? <p className="mt-4 leading-relaxed text-muted-foreground">{intro}</p> : null}
              {jobSummary ? (
                <div className="mt-4">
                  <p className="eyebrow">Job summary</p>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{jobSummary}</p>
                </div>
              ) : null}
              <div className="mt-5 divide-y divide-border border-y border-border">
                {computedLines
                  .filter((line) => line.description.trim())
                  .map((line) => (
                    <div key={line.key} className="flex items-start justify-between gap-4 py-3">
                      <div>
                        <p className="font-medium">{line.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {line.quantity} × {formatGbp(line.unitAmountPence)} ({unitLabel(line.unit)})
                        </p>
                      </div>
                      <p className="shrink-0 font-medium">{formatGbp(line.lineTotalPence)}</p>
                    </div>
                  ))}
              </div>
              <p className="mt-4 text-right font-display text-2xl tracking-[-0.03em]">{formatGbp(totalPence)}</p>
              {notes ? <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{notes}</p> : null}
            </div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Actions</h2>
            <div className="mt-4 flex flex-col gap-3">
              {quote.enquiryId ? (
                <Link to="/admin/enquiries/$id" params={{ id: quote.enquiryId }} className="text-sm underline underline-offset-4">
                  Back to enquiry
                </Link>
              ) : null}
              <Link to="/admin/quotes" className="text-sm underline underline-offset-4">
                All quotes
              </Link>
              <button type="button" className="text-left text-sm text-muted-foreground underline underline-offset-4" onClick={() => void removeQuote()}>
                Delete quote
              </button>
            </div>
          </section>
        </aside>
      </div>
    </AdminLayout>
  );
}
