import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHero, Section } from "@/components/site/blocks";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service | Stoica Home Services" },
      { name: "description", content: "Placeholder terms covering quotes, bookings and work carried out by Stoica Home Services in Aberdeen." },
      { property: "og:title", content: "Terms of Service | Stoica Home Services" },
      { property: "og:description", content: "Placeholder terms for the design prototype, to be reviewed before launch." },
    ],
  }),
  component: () => (
    <SiteLayout>
      <PageHero eyebrow="Legal" title="Terms of service." intro="Placeholder content for the prototype. Final terms will be reviewed before launch." crumbs={[{ label: "Terms" }]} />
      <Section>
        <div className="max-w-[68ch] space-y-6 text-[1.02rem] leading-relaxed text-muted-foreground">
          <h2 className="display-md text-foreground">Quotations</h2>
          <p>Quotes are provided in writing and describe what is included. Where a job cannot be assessed accurately from photographs, a short visit may be needed first.</p>
          <h2 className="display-md text-foreground">Scope of work</h2>
          <p>Work requiring regulated electrical, gas or telecoms qualifications is not undertaken and will be referred on. Available services are confirmed during quotation.</p>
          <h2 className="display-md text-foreground">Bookings and cancellations</h2>
          <p>Notice periods and any cancellation terms will be confirmed before launch.</p>
          <h2 className="display-md text-foreground">Payment</h2>
          <p>Payment terms and accepted methods will be confirmed before launch.</p>
        </div>
      </Section>
    </SiteLayout>
  ),
});
