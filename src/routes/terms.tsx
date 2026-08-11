import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHero, Section } from "@/components/site/blocks";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service | Stoica Home Services" },
      {
        name: "description",
        content:
          "Terms covering quotes, bookings and work carried out by Stoica Home Services around Aberdeen.",
      },
      { property: "og:title", content: "Terms of Service | Stoica Home Services" },
      {
        property: "og:description",
        content: "Quotations, scope of work, bookings and payment for Stoica Home Services.",
      },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Legal"
        title="Terms of service."
        intro="How quotations, bookings and completed work are handled by Stoica Home Services."
        crumbs={[{ label: "Terms" }]}
      />
      <Section>
        <div className="max-w-[68ch] space-y-8 text-[1.02rem] leading-relaxed text-muted-foreground">
          <p>
            These terms apply to work requested from Stoica Home Services (Viorel Alin Stoica trading as Stoica Home
            Services) for domestic jobs around Aberdeen and nearby areas. A written quote or booking message may add job-
            specific details; where those differ, the written quote takes priority for that job.
          </p>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Quotations</h2>
            <p>
              Quotes are provided in writing and describe what is included. Prices are based on the information and
              photographs supplied. If the job cannot be assessed fairly from that information, a short visit may be
              needed before a firm price is confirmed. Quotes remain valid for the period stated on the quotation (or 30
              days if no period is shown), unless materials prices or the scope change.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Scope of work</h2>
            <p>
              Stoica Home Services covers practical home, garden and connectivity work as listed on this website.
              Regulated work that requires a specific licence or certification (for example certain gas or electrical
              installation work) is not undertaken and will be declined or referred. Anything outside the written quote
              is agreed in writing before it is started.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Bookings and cancellations</h2>
            <p>
              A booking is confirmed when both sides agree a date and scope in writing (including email or message). If
              you need to cancel or rearrange, please give at least 48 hours&apos; notice where possible so the diary can
              be offered to someone else. Late cancellations or no-shows may incur a reasonable charge for reserved time
              or non-returnable materials already purchased for the job — any such charge will be explained clearly.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Access and site conditions</h2>
            <p>
              Safe access to the property and a clear working area are needed on the day. Hidden issues discovered once
              work starts (for example rotten timber, unsafe wiring, or blocked routes for cabling) will be discussed
              before extra work or cost is added.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Materials</h2>
            <p>
              Materials may be supplied by you or sourced for the job, as agreed at quotation. Ownership of materials
              supplied by Stoica Home Services passes on full payment. Surplus materials bought specifically for your job
              are chargeable unless otherwise agreed.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Payment</h2>
            <p>
              Payment terms are set out on the quotation. For most domestic jobs, payment is due on completion unless a
              deposit or staged payment was agreed in writing. Accepted methods are confirmed with the quote (typically
              bank transfer). Workmanship is carried out with reasonable care and skill; any concern after completion
              should be raised promptly so it can be inspected and put right where appropriate.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Limitation</h2>
            <p>
              Stoica Home Services is not liable for delays or loss caused by events outside reasonable control, or for
              consequential loss beyond the price of the agreed work, except where liability cannot be limited by law
              (including for death or personal injury caused by negligence, or fraud).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Governing law</h2>
            <p>These terms are governed by the law of Scotland. Courts in Scotland have exclusive jurisdiction.</p>
            <p className="text-sm">Last updated: August 2026</p>
          </section>
        </div>
      </Section>
    </SiteLayout>
  );
}
