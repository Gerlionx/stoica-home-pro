import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { FinalCta, PageHero, Section, SectionHead } from "@/components/site/blocks";
import { areas, img } from "@/data/mock";

export const Route = createFileRoute("/areas")({
  head: () => ({
    meta: [
      { title: "Areas We Cover — Aberdeen & Surrounding Areas | Stoica Home Services" },
      { name: "description", content: "Stoica Home Services covers Aberdeen and the surrounding areas including Bridge of Don, Dyce, Westhill, Cults, Peterculter and Kingswells." },
      { property: "og:title", content: "Areas we cover | Stoica Home Services" },
      { property: "og:description", content: "Aberdeen city-wide plus surrounding towns and villages. Travel beyond is confirmed at quotation." },
    ],
  }),
  component: AreasPage,
});

function AreasPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Areas we cover"
        title="Aberdeen, and the places around it."
        intro="Aberdeen is home. The surrounding towns and villages below are sample service areas for this prototype and will be confirmed before launch."
        crumbs={[{ label: "Areas We Cover" }]}
        image={img.serviceGarden}
      />

      <Section>
        <SectionHead eyebrow="Coverage" title="Where work is usually carried out." />
        <div className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {areas.map((a) => (
            <div key={a.name} className="bg-background p-8">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-[1.25rem] tracking-[-0.02em]">{a.name}</h3>
                <span className="eyebrow shrink-0 pt-1">{a.priority}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-[60ch] text-sm text-muted-foreground">
          Not on the list? Get in touch anyway. Travel outside the usual area is agreed in writing before any
          work is booked, so there are no surprises on the invoice.
        </p>
      </Section>

      <FinalCta title="Working in your area this week." body="Send the postcode with your enquiry and travel is confirmed as part of the quote." />
    </SiteLayout>
  );
}
