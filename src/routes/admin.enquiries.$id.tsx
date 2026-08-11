import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, MessageCircle, Mail, Check, FileText } from "lucide-react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, StatusPill, inputClass } from "@/components/admin/AdminLayout";
import {
  createQuoteFromEnquiryFn,
  fetchEnquiryFn,
  fetchQuotesForEnquiryFn,
  updateEnquiryNotesFn,
  updateEnquiryStatusFn,
} from "@/lib/content";
import { formatGbp } from "@/lib/money";

export const Route = createFileRoute("/admin/enquiries/$id")({
  loader: async ({ params }) => {
    const [enquiry, quotes] = await Promise.all([
      fetchEnquiryFn({ data: params.id }),
      fetchQuotesForEnquiryFn({ data: params.id }),
    ]);
    if (!enquiry) throw notFound();
    return { enquiry, quotes };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.enquiry.name} | Stoica Admin` : "Enquiry | Stoica Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  notFoundComponent: () => (
    <AdminLayout>
      <p className="text-muted-foreground">That enquiry couldn't be found.</p>
    </AdminLayout>
  ),
  component: EnquiryDetail,
});

const statusOptions = ["New", "Contacted", "Quote needed", "Quoted", "Booked", "Completed", "Closed"] as const;

function EnquiryDetail() {
  const { enquiry: e, quotes } = Route.useLoaderData();
  const router = useRouter();
  const [status, setStatus] = useState(e.status);
  const [notes, setNotes] = useState(e.notes ?? "");
  const [savingNotes, setSavingNotes] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [creatingQuote, setCreatingQuote] = useState(false);

  async function changeStatus(next: typeof status) {
    setSavingStatus(true);
    try {
      await updateEnquiryStatusFn({ data: { id: e.id, status: next } });
      setStatus(next);
      toast.success(`Marked as ${next}.`);
      await router.invalidate();
    } catch {
      toast.error("Could not update status.");
    } finally {
      setSavingStatus(false);
    }
  }

  async function saveNotes() {
    setSavingNotes(true);
    try {
      await updateEnquiryNotesFn({ data: { id: e.id, notes } });
      toast.success("Note saved.");
    } catch {
      toast.error("Could not save note.");
    } finally {
      setSavingNotes(false);
    }
  }

  async function createQuote() {
    setCreatingQuote(true);
    try {
      const quote = await createQuoteFromEnquiryFn({ data: { enquiryId: e.id } });
      if (!quote) throw new Error("missing quote");
      toast.success(`Quote ${quote.quoteNumber} created.`);
      await router.navigate({ to: "/admin/quotes/$id", params: { id: quote.id } });
    } catch {
      toast.error("Could not create a quote from this enquiry.");
    } finally {
      setCreatingQuote(false);
    }
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title={e.name}
        subtitle={`${e.serviceLabel ?? "General enquiry"} · ${e.area || "Area not given"} · ${e.receivedLabel}`}
        actions={
          <>
            <AdminButton onClick={() => void createQuote()} disabled={creatingQuote}>
              <FileText className="size-4" /> {creatingQuote ? "Creating…" : "Create quote"}
            </AdminButton>
            {e.phone && (
              <a
                href={`tel:${e.phone}`}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border bg-surface px-4 text-[0.8rem] font-medium hover:bg-surface-2"
              >
                <Phone className="size-4" /> Call
              </a>
            )}
            {e.phone && (
              <a
                href={`https://wa.me/${e.phone.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border bg-surface px-4 text-[0.8rem] font-medium hover:bg-surface-2"
              >
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            )}
            {e.email && (
              <a
                href={`mailto:${e.email}`}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border bg-surface px-4 text-[0.8rem] font-medium hover:bg-surface-2"
              >
                <Mail className="size-4" /> Email
              </a>
            )}
          </>
        }
      />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Problem description</h2>
            <p className="mt-3 text-[0.98rem] leading-relaxed text-muted-foreground">{e.problem}</p>
          </section>
          {e.photoUrls.length > 0 && (
            <section className="rounded-sm border border-border p-5">
              <h2 className="font-display text-lg tracking-[-0.02em]">Photos</h2>
              <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {e.photoUrls.map((url) => (
                  <div key={url} className="media-frame aspect-square">
                    <img src={url} alt="" loading="lazy" className="size-full object-cover" />
                  </div>
                ))}
              </div>
            </section>
          )}
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Quotes for this enquiry</h2>
            {quotes.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No quotes yet. Use Create quote to generate one from this request.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {quotes.map((q) => (
                  <li key={q.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div>
                      <p className="font-medium">{q.quoteNumber}</p>
                      <p className="text-muted-foreground">
                        {formatGbp(q.totalPence)} · {q.status}
                      </p>
                    </div>
                    <Link to="/admin/quotes/$id" params={{ id: q.id }} className="underline underline-offset-4">
                      Open
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Internal notes</h2>
            <textarea
              rows={4}
              className={`${inputClass} mt-3 resize-none`}
              placeholder="Notes for yourself — never shown to the customer."
              value={notes}
              onChange={(ev) => setNotes(ev.target.value)}
            />
            <div className="mt-3">
              <AdminButton variant="outline" onClick={() => void saveNotes()}>
                {savingNotes ? "Saving…" : "Save note"}
              </AdminButton>
            </div>
          </section>
        </div>
        <aside className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Status</h2>
            <div className="mt-3">
              <StatusPill status={status} />
            </div>
            <select
              className={`${inputClass} mt-3`}
              value={status}
              disabled={savingStatus}
              onChange={(ev) => void changeStatus(ev.target.value as typeof status)}
            >
              {statusOptions.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            {status !== "Contacted" && (
              <div className="mt-3">
                <AdminButton onClick={() => void changeStatus("Contacted")}>
                  <Check className="size-4" /> Mark contacted
                </AdminButton>
              </div>
            )}
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Customer</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Name</dt>
                <dd>{e.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Phone</dt>
                <dd>{e.phone || "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Email</dt>
                <dd>{e.email || "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Preferred</dt>
                <dd>{e.preferredContact}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Area</dt>
                <dd>{e.area || "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Postcode</dt>
                <dd>{e.postcode || "—"}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </AdminLayout>
  );
}
