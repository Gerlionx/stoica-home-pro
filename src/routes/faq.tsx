import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ButtonLink, Faq, FinalCta, PageHero, Section } from "@/components/site/blocks";
import { faqs } from "@/data/mock";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — Quotes, Coverage & Services | Stoica Home Services" },
      { name: "description", content: "Common questions about quotes, service areas, Wi-Fi troubleshooting, Ethernet installation and booking work in Aberdeen." },
      { property: "og:title", content: "Frequently asked questions | Stoica Home Services" },
      { property: "og:description", content: "How quoting works, what's covered and what to send with your enquiry." },
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="FAQ"
        title="Questions, answered plainly."
        intro="Where a factual answer still needs confirming, it's marked as placeholder content for this prototype."
        crumbs={[{ label: "FAQ" }]}
      />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[0.6fr_1.4fr] lg:gap-20">
          <div>
            <p className="eyebrow">Still unsure?</p>
            <h2 className="display-md mt-4 max-w-[14ch]">Just describe the problem.</h2>
            <div className="mt-8"><ButtonLink to="/quote">Request a quote</ButtonLink></div>
          </div>
          <Faq items={faqs} />
        </div>
      </Section>
      <FinalCta />
    </SiteLayout>
  );
}
