import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ButtonLink, FinalCta, PageHero, ProjectCard, Section, SectionHead } from "@/components/site/blocks";
import { fetchPublishedProjectsFn } from "@/lib/content";

export const Route = createFileRoute("/projects/")({
  loader: async () => ({
    projects: await fetchPublishedProjectsFn(),
  }),
  head: () => ({
    meta: [
      { title: "Our Work — Recent Projects in Aberdeen | Stoica Home Services" },
      {
        name: "description",
        content:
          "Recent home, garden and connectivity projects across Aberdeen — painting, mounting, assembly, Ethernet installations and garden office internet.",
      },
      { property: "og:title", content: "Recent work around Aberdeen | Stoica Home Services" },
      { property: "og:description", content: "Real projects with the problem, the approach and the result explained." },
    ],
  }),
  component: ProjectsPage,
});

const filters = ["All", "Home", "Garden", "Connectivity"] as const;

function ProjectsPage() {
  const { projects } = Route.useLoaderData();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const published = projects.filter((p) => p.status === "Published");
  const shown = published.filter((p) => filter === "All" || p.category === filter);

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Our work"
        title="Work around Aberdeen."
        intro="A growing record of finished jobs. Each one explains what the problem was, what was done and how it turned out — photographed on the day."
        crumbs={[{ label: "Our Work" }]}
      />

      <Section>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`min-h-[44px] rounded-sm border px-5 text-[0.78rem] font-medium tracking-[0.12em] uppercase transition-colors ${
                filter === f ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-foreground/40"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="mt-14 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((p, i) => (
            <div key={p.slug} className={i === 0 ? "md:col-span-2" : ""}>
              <ProjectCard project={p} size={i === 0 ? "large" : "default"} />
            </div>
          ))}
        </div>

        {shown.length === 0 && (
          <div className="mt-14 border border-dashed border-border p-16 text-center">
            <h2 className="display-md">Nothing in this category yet.</h2>
            <p className="mt-3 text-muted-foreground">New projects are added as jobs are completed.</p>
          </div>
        )}
      </Section>

      <Section tone="surface">
        <SectionHead
          eyebrow="Photography"
          title="More work is added regularly."
          intro="Every completed job is photographed with permission. If you'd like to see something similar to your own, just ask."
          action={<ButtonLink to="/quote" variant="ghost">Request a quote</ButtonLink>}
        />
      </Section>

      <FinalCta />
    </SiteLayout>
  );
}
