import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import {
  ButtonLink,
  FinalCta,
  PageHero,
  ProcessBlock,
  RelatedProjects,
  Section,
  SectionHead,
  TrustBlock,
} from "@/components/site/blocks";
import { img } from "@/data/mock";
import { fetchSiteSettingsFn } from "@/lib/content";
import { OwnerPortrait } from "@/components/site/OwnerPortrait";

export const Route = createFileRoute("/about")({
  loader: async () => {
    const siteSettings = await fetchSiteSettingsFn();
    return { siteSettings };
  },
  head: () => ({
    meta: [
      {
        title: "About Alin Stoica — Telecoms Engineer & Home Services | Aberdeen",
      },
      {
        name: "description",
        content:
          "Alin Stoica is a telecommunications engineer with Openreach network experience across Scotland and the UK, offering home networking plus painting, repairs and garden work in Aberdeen.",
      },
      { property: "og:title", content: "Meet Alin | Stoica Home Services, Aberdeen" },
      {
        property: "og:description",
        content:
          "Owner-operated. Serious telecoms and networking background, plus practical home and garden work — without the hard sell.",
      },
    ],
  }),
  component: AboutPage,
});

const skills = [
  {
    title: "Telecoms & fibre",
    body: "Openreach network experience across Scotland and the wider UK — exchanges, central telecoms sites, underground and overground fibre.",
  },
  {
    title: "Home networking",
    body: "Wi-Fi, Ethernet and tidy data routes assessed for the building you actually have.",
  },
  {
    title: "Painting & finishing",
    body: "Preparation first, then a clean finish — including plastering and interior work where needed.",
  },
  {
    title: "Repairs & maintenance",
    body: "The everyday jobs that keep a home working, done carefully and left tidy.",
  },
  {
    title: "Assembly & mounting",
    body: "Correct fixings for the wall you have, with cables considered when a screen or shelf goes up.",
  },
  {
    title: "Garden & outdoor",
    body: "Practical outdoor work and structures, with garden-office connectivity when that is part of the brief.",
  },
];

function AboutPage() {
  const { siteSettings } = Route.useLoaderData();
  const ownerPhoto = siteSettings?.ownerPhotoUrl || img.alinPortrait;
  const aboutPage = siteSettings?.pagesJson?.about;
  const heroTitle = aboutPage?.heroTitle || "One person, responsible for the work.";
  const heroIntro =
    aboutPage?.heroIntro ||
    "Stoica Home Services is owner-operated by Alin Stoica in Aberdeen. He quotes the job, does the job and answers the phone afterwards.";
  return (
    <SiteLayout>
      <PageHero
        eyebrow="About"
        title={heroTitle}
        intro={heroIntro}
        crumbs={[{ label: "About" }]}
      />

      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-16 xl:gap-20">
          <OwnerPortrait src={ownerPhoto} alt="Alin Stoica, owner of Stoica Home Services" size="lg" />
          <div className="flex flex-col justify-center">
            <p className="eyebrow">Meet Alin</p>
            <h2 className="display-lg mt-5 max-w-[15ch]">A proper telecoms background — and the rest of the house.</h2>
            <div className="mt-6 space-y-4 text-[1.05rem] leading-relaxed text-muted-foreground">
              {siteSettings?.aboutIntro ? (
                <p>{siteSettings.aboutIntro}</p>
              ) : (
                <>
                  <p>
                    Alin is a telecommunications engineer with more than ten years in telecoms and networking. For much
                    of the last eight to ten years he has worked across Scotland and the wider UK on Openreach network
                    infrastructure — including exchange and central telecoms sites, and fibre work both underground and
                    overground.
                  </p>
                  <p>
                    That experience is the backbone of the connectivity side of the business: Wi-Fi, Ethernet, data
                    cabling and linking garden offices without guesswork. Alongside it, he takes on the practical work
                    homes actually need — painting, plastering and interior finishing, repairs, assembly, and garden
                    jobs — so you are not juggling three different people for one short list.
                  </p>
                  <p>
                    The approach stays straightforward: turn up when agreed, explain what’s involved, do it carefully
                    and leave the place tidy. No drama, no hard sell — just work done properly.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHead
          eyebrow="Home. Garden. Connectivity."
          title="One business, three sides."
          intro="They belong together because homes don’t separate them. A mounted TV usually needs cables tidied. A garden office needs building and connecting."
        />
        <div className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((s) => (
            <div key={s.title} className="bg-background p-8">
              <h3 className="font-display text-[1.2rem] tracking-[-0.02em]">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="How work is approached" title="Careful, in the ordinary sense." />
        <div className="mt-12">
          <TrustBlock />
        </div>
      </Section>

      <Section tone="surface">
        <SectionHead eyebrow="Real work" title="Recent projects." />
        <div className="mt-12">
          <RelatedProjects />
        </div>
      </Section>

      <Section>
        <SectionHead
          eyebrow="How it works"
          title="From message to finished job."
          action={
            <ButtonLink to="/areas" variant="ghost">
              Areas covered
            </ButtonLink>
          }
        />
        <div className="mt-12">
          <ProcessBlock />
        </div>
      </Section>

      <FinalCta />
    </SiteLayout>
  );
}
