import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ButtonLink, Faq, FinalCta, PageHero, ProjectCard, Section, SectionHead } from "@/components/site/blocks";
import { faqs, problems, type Family } from "@/data/mock";
import { fetchPublishedProjectsFn, fetchPublishedServicesFn } from "@/lib/content";

export const Route = createFileRoute("/services/")({
  loader: async () => {
    const [services, projects] = await Promise.all([
      fetchPublishedServicesFn(),
      fetchPublishedProjectsFn(),
    ]);
    return { services, projects };
  },
  head: () => ({
    meta: [
      { title: "Services — Home, Garden & Connectivity | Stoica Home Services" },
      {
        name: "description",
        content:
          "Repairs, painting, assembly, garden work, Wi-Fi troubleshooting, Ethernet cabling and garden office internet across Aberdeen.",
      },
      { property: "og:title", content: "Services | Stoica Home Services, Aberdeen" },
      {
        property: "og:description",
        content: "Three service families — Home, Garden & Outdoor and Connectivity — from one owner-operated business in Aberdeen.",
      },
    ],
  }),
  component: ServicesPage,
});

const filters = ["All", "Home", "Garden", "Connectivity"] as const;

const familyIntros: { name: Family; title: string; copy: string }[] = [
  { name: "Home", title: "Home", copy: "Repairs, painting, mounting, assembly and everyday maintenance." },
  { name: "Garden", title: "Garden & Outdoor", copy: "Outdoor assembly, maintenance and practical garden jobs." },
  { name: "Connectivity", title: "Connectivity", copy: "Wi-Fi problems, Ethernet, home networking and internet beyond the house." },
];

function ServicesPage() {
  const { services, projects } = Route.useLoaderData();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const shown = services.filter((s) => filter === "All" || s.family === filter);

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Services"
        title="What can we help with?"
        intro="Three families of work from one owner-operated business in Aberdeen. If the job you need isn't listed, describe it anyway — most things fall somewhere in between."
        crumbs={[{ label: "Services" }]}
      />

      <Section>
        <div className="grid gap-px overflow-hidden border border-border bg-border md:grid-cols-3">
          {familyIntros.map((f) => (
            <div key={f.name} className="bg-background p-8">
              <h2 className="display-md">{f.title}</h2>
              <p className="mt-3 max-w-[30ch] text-[0.98rem] leading-relaxed text-muted-foreground">{f.copy}</p>
              <p className="eyebrow mt-6">{services.filter((s) => s.family === f.name).length} services</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="surface" className="pt-0 md:pt-0">
        <SectionHead eyebrow="Every service" title="Browse the full list." />

        <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter services">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`min-h-[44px] rounded-sm border px-5 text-[0.78rem] font-medium tracking-[0.12em] uppercase transition-colors ${
                filter === f
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:border-foreground/40"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((s) => (
            <Link key={s.slug} to="/services/$slug" params={{ slug: s.slug }} className="group flex flex-col">
              <div className="media-frame aspect-[4/3]">
                <img src={s.image} alt={s.title} loading="lazy" className="reveal-img size-full object-cover" />
              </div>
              <div className="mt-5 flex items-start justify-between gap-4">
                <h3 className="font-display text-xl tracking-[-0.02em]">{s.title}</h3>
                <span className="eyebrow shrink-0 pt-1">{s.family}</span>
              </div>
              <p className="mt-2 max-w-[38ch] text-[0.95rem] text-muted-foreground">{s.short}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-[0.78rem] font-medium tracking-[0.12em] uppercase">
                View service <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="eyebrow">Popular problems</p>
            <h2 className="display-lg mt-5 max-w-[14ch]">Said in your own words.</h2>
            <p className="mt-6 max-w-[38ch] text-[1.02rem] leading-relaxed text-muted-foreground">
              These are the requests that come up most often. None of them need a technical name.
            </p>
            <div className="mt-8">
              <ButtonLink to="/quote">Request a quote</ButtonLink>
            </div>
          </div>
          <ul className="grid gap-px self-start border border-border bg-border sm:grid-cols-2">
            {problems.map((p) => (
              <li key={p} className="bg-background p-6 font-display text-[1.05rem] tracking-[-0.02em]">
                “{p}”
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHead
          eyebrow="Relevant work"
          title="Recently completed."
          action={<ButtonLink to="/projects" variant="ghost">All projects</ButtonLink>}
        />
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {projects.filter((p) => p.status === "Published").slice(0, 3).map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div>
            <p className="eyebrow">Questions</p>
            <h2 className="display-lg mt-5 max-w-[12ch]">Before you ask.</h2>
            <div className="mt-8">
              <ButtonLink to="/faq" variant="outline">All questions</ButtonLink>
            </div>
          </div>
          <Faq items={faqs.slice(0, 4)} />
        </div>
      </Section>

      <FinalCta />
    </SiteLayout>
  );
}
