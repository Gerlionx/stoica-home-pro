import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ButtonLink, Faq, FinalCta, PageHero, Section } from "@/components/site/blocks";
import { fetchSiteFaqsFn, fetchSiteSettingsFn } from "@/lib/content";

export const Route = createFileRoute("/faq")({
  loader: async () => {
    const [faqs, siteSettings] = await Promise.all([fetchSiteFaqsFn(), fetchSiteSettingsFn()]);
    return { faqs, siteSettings };
  },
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
  const { faqs, siteSettings } = Route.useLoaderData();
  const items = faqs.map((f) => ({ q: f.question, a: f.answer }));
  const faqPage = siteSettings?.pagesJson?.faq;
  const heroTitle = faqPage?.heroTitle || "Questions, answered plainly.";
  const heroIntro =
    faqPage?.heroIntro ||
    "Coverage, materials, networking, quoting and how the business works — the things people usually ask before getting in touch.";
  return (
    <SiteLayout>
      <PageHero
        eyebrow="FAQ"
        title={heroTitle}
        intro={heroIntro}
        crumbs={[{ label: "FAQ" }]}
      />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[0.6fr_1.4fr] lg:gap-20">
          <div>
            <p className="eyebrow">Still unsure?</p>
            <h2 className="display-md mt-4 max-w-[14ch]">Just describe the problem.</h2>
            <div className="mt-8"><ButtonLink to="/quote">Request a quote</ButtonLink></div>
          </div>
          <Faq items={items} />
        </div>
      </Section>
      <FinalCta />
    </SiteLayout>
  );
}
