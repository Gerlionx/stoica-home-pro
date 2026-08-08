import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ButtonLink, FinalCta, PageHero, ProcessBlock, RelatedProjects, Section, SectionHead, TrustBlock } from "@/components/site/blocks";
import { img } from "@/data/mock";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Alin Stoica — Owner-Operated in Aberdeen | Stoica Home Services" },
      { name: "description", content: "Stoica Home Services is owner-operated by Alin Stoica in Aberdeen: home repairs, painting, assembly, garden work and home connectivity." },
      { property: "og:title", content: "Meet Alin | Stoica Home Services, Aberdeen" },
      { property: "og:description", content: "One person, real skills, real work. Home, garden and connectivity across Aberdeen." },
    ],
  }),
  component: AboutPage,
});

const skills = [
  { title: "Repairs & maintenance", body: "The everyday jobs that keep a home working." },
  { title: "Painting & finishing", body: "Preparation first, then a clean finish." },
  { title: "Assembly & mounting", body: "Correct fixings for the wall you actually have." },
  { title: "Garden & outdoor", body: "Structures built level, gardens left tidy." },
  { title: "Wi-Fi & networking", body: "Coverage assessed and improved, in plain language." },
  { title: "Ethernet & cabling", body: "Wired connections with routes you won't notice." },
];

const toConfirm = [
  { label: "Public liability insurance", note: "Details to be confirmed before launch." },
  { label: "Qualifications", note: "Only verified qualifications will be listed here." },
  { label: "Trade memberships", note: "To be confirmed. No claims made in this prototype." },
];

function AboutPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="About"
        title="One person, responsible for the work."
        intro="Stoica Home Services is owner-operated. Alin quotes the job, does the job and answers the phone afterwards."
        crumbs={[{ label: "About" }]}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1fr] lg:gap-20">
          <div className="media-frame aspect-[4/5]">
            <img src={img.alinPortrait} alt="Alin Stoica" loading="lazy" className="size-full object-cover" />
          </div>
          <div className="flex flex-col justify-center">
            <p className="eyebrow">Meet Alin</p>
            <h2 className="display-lg mt-5 max-w-[15ch]">Why the business exists.</h2>
            <div className="mt-6 space-y-4 text-[1.05rem] leading-relaxed text-muted-foreground">
              <p>
                Most households don't have one problem — they have a short list. A shelf, a sticking door,
                a room that needs painting, and Wi-Fi that gives up halfway up the stairs. Finding one
                person who'll deal with all of it is harder than it should be.
              </p>
              <p>
                Stoica Home Services exists to be that person. Practical work around the house and garden,
                plus the home networking side that most trades don't touch.
              </p>
              <p>
                The approach is simple: turn up when agreed, explain what's involved, do it carefully and
                leave the place tidy.
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHead eyebrow="Home. Garden. Connectivity." title="One business, three sides." intro="They belong together because homes don't separate them. A mounted TV usually needs cables tidied. A garden office needs building and connecting." />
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
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <p className="eyebrow">To be confirmed</p>
            <h2 className="display-md mt-5 max-w-[20ch]">Content requiring verification before launch.</h2>
            <p className="mt-5 max-w-[42ch] text-[1rem] leading-relaxed text-muted-foreground">
              Nothing on this prototype claims credentials that haven't been verified. These placeholders are
              here so the design accommodates them once confirmed.
            </p>
          </div>
          <ul className="divide-y divide-border border-y border-border self-start">
            {toConfirm.map((t) => (
              <li key={t.label} className="flex flex-wrap items-center justify-between gap-3 py-5">
                <span className="font-display text-[1.1rem] tracking-[-0.02em]">{t.label}</span>
                <span className="rounded-sm bg-copper-soft px-3 py-1 text-[0.7rem] font-medium tracking-[0.12em] uppercase">
                  Placeholder
                </span>
                <span className="w-full text-sm text-muted-foreground">{t.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHead eyebrow="How it works" title="From message to finished job." action={<ButtonLink to="/areas" variant="ghost">Areas covered</ButtonLink>} />
        <div className="mt-12"><ProcessBlock /></div>
      </Section>

      <FinalCta />
    </SiteLayout>
  );
}
