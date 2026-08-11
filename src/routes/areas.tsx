import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AreaCoverageMapModal } from "@/components/site/AreaCoverageMapModal";
import { PostcodeCoverageChecker } from "@/components/site/PostcodeCoverageChecker";
import { SiteLayout } from "@/components/site/SiteLayout";
import { FinalCta, PageHero, Section, SectionHead } from "@/components/site/blocks";
import { areaBounds, type CoverageArea } from "@/lib/coverage";
import { fetchActiveAreasFn, fetchSiteSettingsFn } from "@/lib/content";

export const Route = createFileRoute("/areas")({
  loader: async () => {
    const [areas, siteSettings] = await Promise.all([fetchActiveAreasFn(), fetchSiteSettingsFn()]);
    return { areas, siteSettings };
  },
  head: () => ({
    meta: [
      { title: "Areas We Cover — Aberdeen & Surrounding Areas | Stoica Home Services" },
      {
        name: "description",
        content:
          "Stoica Home Services works across Aberdeen and nearby towns including Bridge of Don, Dyce, Westhill, Cults, Peterculter and Kingswells. Check your postcode for coverage.",
      },
      { property: "og:title", content: "Areas we cover | Stoica Home Services" },
      {
        property: "og:description",
        content: "Clear coverage across Aberdeen and surrounding towns. Check your postcode or send an enquiry for areas further out.",
      },
    ],
  }),
  component: AreasPage,
});

const defaultHeroTitle = "Aberdeen, and the places around it.";
const defaultHeroIntro =
  "Stoica Home Services is based in Aberdeen and regularly works across the city and nearby towns. Open an area below to see an approximate coverage outline, or check your postcode to see whether services are available where you are.";

function AreasPage() {
  const { areas, siteSettings } = Route.useLoaderData();
  const areasPage = siteSettings?.pagesJson?.areas;
  const heroTitle = areasPage?.heroTitle?.trim() || defaultHeroTitle;
  const heroIntro = areasPage?.heroIntro?.trim() || defaultHeroIntro;
  const [selected, setSelected] = useState<CoverageArea | null>(null);

  return (
    <SiteLayout>
      <PageHero eyebrow="Areas we cover" title={heroTitle} intro={heroIntro} crumbs={[{ label: "Areas We Cover" }]} />

      <Section>
        <SectionHead
          eyebrow="Coverage"
          title="Where work is usually carried out."
          intro="Select an area to open a map with an approximate coverage border. Use the postcode checker if you want a quick yes or no for your address."
        />

        <div className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {areas.map((a) => {
            const hasMap = Boolean(areaBounds(a));
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => setSelected(a)}
                className="bg-background p-8 text-left transition-colors hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-foreground"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-[1.25rem] tracking-[-0.02em]">{a.name}</h3>
                  <span className="eyebrow shrink-0 pt-1">{a.priority}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a.description}</p>
                <p className="eyebrow mt-5 text-foreground/70">{hasMap ? "View coverage map" : "View details"}</p>
              </button>
            );
          })}
        </div>

        <p className="mt-8 max-w-[60ch] text-sm text-muted-foreground">
          Not on the list? Check your postcode below, or send an enquiry. Travel outside the usual area is agreed in
          writing before any work is booked.
        </p>
      </Section>

      <Section tone="surface">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start lg:gap-16">
          <div>
            <p className="eyebrow">How coverage works</p>
            <ul className="mt-6 space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">Primary</span> — Aberdeen city-wide, including the west end
                and city centre.
              </li>
              <li>
                <span className="font-medium text-foreground">Surrounding towns</span> — Bridge of Don, Dyce, Westhill,
                Cults, Peterculter, Kingswells and similar nearby areas.
              </li>
              <li>
                <span className="font-medium text-foreground">Wider Aberdeenshire</span> — considered on request. Travel is
                agreed as part of the quote.
              </li>
            </ul>
          </div>
          <PostcodeCoverageChecker areas={areas} />
        </div>
      </Section>

      <FinalCta
        title="Working near you this week?"
        body="Include your postcode with the enquiry. If your area is outside the usual list, Alin will confirm whether travel can be arranged."
      />

      {selected && <AreaCoverageMapModal area={selected} onClose={() => setSelected(null)} />}
    </SiteLayout>
  );
}
