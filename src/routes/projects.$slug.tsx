import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ArrowRight, Star } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PhotoCover, PhotoLightboxProvider, PhotoMasonry } from "@/components/site/ImageLightbox";
import { ButtonLink, FinalCta, ProjectCard, Section, SectionHead, TrustBlock } from "@/components/site/blocks";
import { fetchProjectFn, fetchPublishedProjectsFn, fetchPublishedServicesFn } from "@/lib/content";
import { resolveProjectSlug } from "@/lib/project-slugs";

export const Route = createFileRoute("/projects/$slug")({
  loader: async ({ params }) => {
    const canonical = resolveProjectSlug(params.slug);
    if (canonical !== params.slug) {
      throw redirect({
        to: "/projects/$slug",
        params: { slug: canonical },
        replace: true,
      });
    }
    const project = await fetchProjectFn({ data: params.slug });
    if (!project) throw notFound();
    const [services, allProjects] = await Promise.all([
      fetchPublishedServicesFn(),
      fetchPublishedProjectsFn(),
    ]);
    return { project, services, allProjects };
  },
  head: ({ loaderData }) => {
    const project = loaderData?.project;
    if (!project) {
      return { meta: [{ title: "Project not found | Stoica Home Services" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${project.title}, ${project.location} | Stoica Home Services`;
    const description = `${project.outcome} A ${project.category.toLowerCase()} project completed in ${project.location} by Stoica Home Services, Aberdeen.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  notFoundComponent: ProjectNotFound,
  component: ProjectDetail,
});

function ProjectNotFound() {
  return (
    <SiteLayout>
      <Section>
        <h1 className="display-lg">That project doesn't exist.</h1>
        <div className="mt-8">
          <ButtonLink to="/projects">View all projects</ButtonLink>
        </div>
      </Section>
    </SiteLayout>
  );
}

function ProjectDetail() {
  const { project, services, allProjects } = Route.useLoaderData();
  const used = project.servicesUsed
    .map((s) => services.find((x) => x.slug === s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const related = allProjects.filter((p) => p.slug !== project.slug).slice(0, 3);
  const gallery = project.gallery.length ? project.gallery : [project.image];

  return (
    <SiteLayout>
      <PhotoLightboxProvider cover={project.image} gallery={gallery} caption={project.title}>
      <section className="border-b border-border">
        <div className="shell pt-10 pb-14 md:pt-14">
          <nav aria-label="Breadcrumb" className="mb-10 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">
              Home
            </Link>
            <span aria-hidden>/</span>
            <Link to="/projects" className="hover:text-foreground">
              Our Work
            </Link>
            <span aria-hidden>/</span>
            <span className="text-foreground">{project.title}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow">
                {project.category} · {project.location}
              </p>
              <h1 className="display-xl mt-5 max-w-[14ch]">{project.title}</h1>
            </div>
            <p className="max-w-[46ch] text-[1.05rem] leading-relaxed text-muted-foreground lg:pb-2">
              {project.summary}
            </p>
          </div>

          <div className="media-frame-fit mt-12 max-w-3xl">
            <PhotoCover src={project.image} alt={project.title} />
          </div>

          <dl className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-4">
            {[
              ["Location", project.location],
              ["Category", project.category],
              ["Completed", project.date],
              ["Coverage", "Aberdeen & surrounding areas"],
            ].map(([k, v]) => (
              <div key={k} className="bg-background p-6">
                <dt className="eyebrow">{k}</dt>
                <dd className="mt-2 text-[1rem]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Section>
        <div className="grid gap-14 lg:grid-cols-3 lg:gap-16">
          <div>
            <p className="eyebrow">The problem</p>
            <p className="mt-5 text-[1.02rem] leading-relaxed text-muted-foreground">{project.problem}</p>
          </div>
          <div>
            <p className="eyebrow">What we did</p>
            <ul className="mt-5 space-y-4">
              {project.did.map((d, i) => (
                <li key={d} className="grid grid-cols-[2rem_1fr] gap-2 text-[1.02rem] leading-relaxed">
                  <span className="font-display text-copper">0{i + 1}</span>
                  <span className="text-muted-foreground">{d}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">The result</p>
            <p className="mt-5 text-[1.02rem] leading-relaxed text-muted-foreground">{project.result}</p>
            <div className="mt-8">
              <ButtonLink to="/quote" variant="outline">
                Tell Alin about a similar job
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHead eyebrow="Gallery" title="From the day." />
        <div className="mt-12">
          <PhotoMasonry sources={gallery} />
        </div>
      </Section>
      </PhotoLightboxProvider>

      {project.testimonial && (
        <Section>
          <figure className="mx-auto max-w-[46ch] text-center">
            <div className="mx-auto flex w-fit gap-0.5 text-copper">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-3.5 fill-current" />
              ))}
            </div>
            <blockquote className="display-md mt-8">{project.testimonial.body}</blockquote>
            <figcaption className="eyebrow mt-8">{project.testimonial.name}</figcaption>
          </figure>
        </Section>
      )}

      <Section tone="surface">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <p className="eyebrow">Services involved</p>
            <div className="mt-5 divide-y divide-border border-y border-border">
              {used.map((s) => (
                <Link
                  key={s.slug}
                  to="/services/$slug"
                  params={{ slug: s.slug }}
                  className="group flex min-h-[64px] items-center justify-between gap-4 py-4"
                >
                  <span>
                    <span className="font-display text-[1.1rem] tracking-[-0.02em]">{s.title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{s.short}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow">About Stoica Home Services</p>
            <h2 className="display-md mt-5 max-w-[18ch]">Owner-operated, working across Aberdeen.</h2>
            <p className="mt-5 text-[1rem] leading-relaxed text-muted-foreground">
              Alin Stoica handles home repairs and improvements alongside home networking, so a job can move between
              the two without a second contractor. Quotes are written, timings are agreed and work is photographed when
              finished.
            </p>
            <div className="mt-8">
              <ButtonLink to="/about" variant="outline">
                About Alin
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="Why homeowners get in touch" title="How the work is handled." />
        <div className="mt-12">
          <TrustBlock />
        </div>
      </Section>

      <Section tone="surface">
        <SectionHead
          eyebrow="Related projects"
          title="More recent work."
          action={
            <ButtonLink to="/projects" variant="ghost">
              All projects
            </ButtonLink>
          }
        />
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {related.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </Section>

      <FinalCta
        title="Have a similar job?"
        body="Tell Alin about it — a short description, a postcode and a photo or two is plenty to start with."
      />
    </SiteLayout>
  );
}
