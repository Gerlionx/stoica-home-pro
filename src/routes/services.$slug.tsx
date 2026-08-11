import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PhotoCover, PhotoLightboxProvider, PhotoMasonry } from "@/components/site/ImageLightbox";
import {
  ButtonLink,
  Faq,
  FinalCta,
  ProcessBlock,
  ProjectCard,
  Section,
  SectionHead,
  TrustBlock,
} from "@/components/site/blocks";
import { business } from "@/data/mock";
import {
  fetchPublishedProjectsFn,
  fetchPublishedServicesFn,
  fetchServiceContentFn,
} from "@/lib/content";

export const Route = createFileRoute("/services/$slug")({
  loader: async ({ params }) => {
    const content = await fetchServiceContentFn({ data: params.slug });
    if (!content) throw notFound();
    const [services, projects] = await Promise.all([
      fetchPublishedServicesFn(),
      fetchPublishedProjectsFn(),
    ]);
    const service = services.find((s) => s.slug === content.slug) ?? null;
    return { content, service, services, projects };
  },
  head: ({ loaderData }) => {
    const meta = loaderData?.content?.meta;
    if (!meta) {
      return { meta: [{ title: "Service not found | Stoica Home Services" }, { name: "robots", content: "noindex" }] };
    }
    return {
      meta: [
        { title: meta.title },
        { name: "description", content: meta.description },
        { property: "og:title", content: meta.title },
        { property: "og:description", content: meta.description },
      ],
    };
  },
  notFoundComponent: ServiceNotFound,
  component: ServiceDetail,
});

function ServiceNotFound() {
  return (
    <SiteLayout>
      <Section>
        <h1 className="display-lg">That service page doesn't exist.</h1>
        <p className="mt-5 max-w-[46ch] text-muted-foreground">
          It may have been renamed. All current services are listed on the services page.
        </p>
        <div className="mt-8">
          <ButtonLink to="/services">View all services</ButtonLink>
        </div>
      </Section>
    </SiteLayout>
  );
}

function ServiceDetail() {
  const { content, service, services, projects } = Route.useLoaderData();
  const related = content.related
    .map((r) => services.find((s) => s.slug === r))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const relatedProjects = projects
    .filter((p) => p.status === "Published" && p.category === service?.family)
    .slice(0, 3);
  const fallbackProjects = projects.filter((p) => p.status === "Published").slice(0, 3);
  const projectList = relatedProjects.length ? relatedProjects : fallbackProjects;
  const gallery = content.gallery.length ? content.gallery : [content.hero.image];
  const photoCaption = service?.title ?? content.hero.title;

  return (
    <SiteLayout>
      <PhotoLightboxProvider cover={content.hero.image} gallery={gallery} caption={photoCaption}>
      {/* Hero */}
      <section className="border-b border-border">
        <div className="shell pt-10 pb-14 md:pt-14 md:pb-20">
          <nav aria-label="Breadcrumb" className="mb-10 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <span aria-hidden>/</span>
            <Link to="/services" className="hover:text-foreground">Services</Link>
            <span aria-hidden>/</span>
            <span className="text-foreground">{service?.title}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow">{content.hero.eyebrow}</p>
              <h1 className="display-xl mt-5 max-w-[15ch]">{content.hero.title}</h1>
            </div>
            <div className="lg:pb-2">
              <p className="max-w-[46ch] text-[1.05rem] leading-relaxed text-muted-foreground">{content.hero.intro}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink to="/quote">Request a quote</ButtonLink>
                <a
                  href={`tel:${business.phone.replace(/\s/g, "")}`}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-sm border border-foreground/25 px-6 text-[0.8rem] font-medium tracking-[0.12em] uppercase transition-colors hover:bg-foreground/5"
                >
                  {business.phoneLabel}
                </a>
              </div>
            </div>
          </div>

          <div className="media-frame-fit mt-12 max-w-3xl">
            <PhotoCover src={content.hero.image} alt={photoCaption} />
          </div>
        </div>
      </section>

      {/* Problem */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <p className="eyebrow">The problem</p>
            <h2 className="display-lg mt-5 max-w-[16ch]">{content.problem.title}</h2>
            <p className="mt-6 max-w-[44ch] text-[1.05rem] leading-relaxed text-muted-foreground">{content.problem.body}</p>
          </div>
          <ul className="divide-y divide-border border-y border-border self-start">
            {content.problem.bullets.map((b) => (
              <li key={b} className="py-5 font-display text-[1.15rem] tracking-[-0.02em]">{b}</li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Explanation + included */}
      <Section tone="surface">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <p className="eyebrow">What we do</p>
            <h2 className="display-lg mt-5 max-w-[16ch]">{content.explain.title}</h2>
            <div className="mt-6 space-y-4 text-[1.05rem] leading-relaxed text-muted-foreground">
              {content.explain.body.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow">What's included</p>
            <ul className="mt-5 divide-y divide-border border-y border-border">
              {content.included.map((i) => (
                <li key={i} className="py-4 text-[1rem]">{i}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* Scenarios */}
      <Section>
        <SectionHead eyebrow="Common scenarios" title="Where this usually comes up." />
        <div className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {content.scenarios.map((s) => (
            <div key={s.title} className="bg-background p-8">
              <h3 className="font-display text-[1.2rem] tracking-[-0.02em]">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Gallery */}
      <Section tone="surface">
        <SectionHead eyebrow="Real work" title="Photographed on completion." />
        <div className="mt-12">
          <PhotoMasonry sources={gallery} />
        </div>
      </Section>
      </PhotoLightboxProvider>

      {/* Process */}
      <Section>
        <SectionHead eyebrow="How it works" title="From first message to finished job." />
        <div className="mt-12">
          <ProcessBlock />
        </div>
      </Section>

      {/* Trust — standalone landing context */}
      <Section tone="surface">
        <SectionHead
          eyebrow="Who you're dealing with"
          title="Stoica Home Services, Aberdeen."
          intro="Owner-operated by Alin Stoica, covering Aberdeen and the surrounding areas. Home, garden and connectivity work from one point of contact."
          action={<ButtonLink to="/about" variant="ghost">About Alin</ButtonLink>}
        />
        <div className="mt-12">
          <TrustBlock />
        </div>
      </Section>

      {/* Related projects */}
      <Section>
        <SectionHead
          eyebrow="Related projects"
          title="Similar jobs, recently done."
          action={<ButtonLink to="/projects" variant="ghost">All projects</ButtonLink>}
        />
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {projectList.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </Section>

      {/* FAQ + related services */}
      <Section tone="surface">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
          <div>
            <p className="eyebrow">Questions</p>
            <h2 className="display-lg mt-5 max-w-[14ch]">Worth knowing.</h2>
            <div className="mt-8">
              <Faq items={content.faqs} />
            </div>
          </div>
          <div>
            <p className="eyebrow">Related services</p>
            <div className="mt-5 divide-y divide-border border-y border-border">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to="/services/$slug"
                  params={{ slug: r.slug }}
                  className="group flex min-h-[64px] items-center justify-between gap-4 py-4"
                >
                  <span>
                    <span className="font-display text-[1.1rem] tracking-[-0.02em]">{r.title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{r.short}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <FinalCta
        title="Have a job like this?"
        body="Describe what's happening in your own words, add a postcode and a couple of photos if they help."
      />
    </SiteLayout>
  );
}
