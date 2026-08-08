import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, Star } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ButtonLink, FinalCta, RelatedProjects, Section, SectionHead, TrustBlock } from "@/components/site/blocks";
import { projects, services } from "@/data/mock";

type Detail = {
  summary: string;
  problem: string;
  did: string[];
  result: string;
  servicesUsed: string[];
  testimonial?: { body: string; name: string };
};

const details: Record<string, Detail> = {
  "garden-office-connectivity-example": {
    summary:
      "A timber garden office at the bottom of a Cults garden had one bar of Wi-Fi on a good day. The owner works from home four days a week and needed calls that didn't drop.",
    problem:
      "The router sat at the front of the house behind a thick granite wall. By the time the signal reached the garden room it was unusable for video calls, and a plug-in extender in the kitchen made no measurable difference.",
    did: [
      "Assessed coverage room by room and out into the garden.",
      "Agreed a route for a protected cable run from the house to the garden room.",
      "Terminated a wall data point inside the office and fed a dedicated access point.",
      "Tidied the internal cable route and tested the connection at the desk.",
    ],
    result:
      "A stable wired connection at the desk with its own access point for wireless devices. Same network name inside and out, so phones move across without dropping.",
    servicesUsed: ["garden-office-internet", "ethernet-data-cabling", "wifi-home-networking"],
    testimonial: {
      body: "SAMPLE REVIEW — placeholder testimonial for this project. Replace with a genuine customer comment before launch.",
      name: "Sample Customer, Cults",
    },
  },
  "home-painting-example": {
    summary:
      "A tired living room in Aberdeen needed bringing back: walls, ceiling and woodwork, with a few patched areas made good first.",
    problem:
      "Previous filler patches had never been sanded flat and showed through in daylight. The owner wanted the room usable again quickly and without dust through the rest of the house.",
    did: [
      "Protected floors and furniture and sealed the doorway.",
      "Filled, sanded and caulked before any paint went on.",
      "Two coats to walls and ceiling, cutting in by hand.",
      "Woodwork finished and the room reassembled the same evening.",
    ],
    result: "A flat, even finish with clean lines at the ceiling and skirtings, and no dust left behind.",
    servicesUsed: ["painting-decorating", "home-maintenance"],
  },
  "ethernet-installation-example": {
    summary:
      "A home office in Westhill relied on a wireless link that dropped during meetings. One cable run solved it.",
    problem:
      "The desk sat two floors from the router. Wireless throughput varied through the day and large file transfers regularly stalled.",
    did: [
      "Planned a CAT6 route through an existing cupboard and loft space.",
      "Installed a wall-mounted data point beside the desk.",
      "Terminated and tested both ends before handover.",
      "Tidied the cables at the router and behind the desk.",
    ],
    result: "A consistent wired connection at the desk, with the wireless network left free for everything else.",
    servicesUsed: ["ethernet-data-cabling", "wifi-home-networking"],
    testimonial: {
      body: "SAMPLE REVIEW — placeholder testimonial demonstrating layout on a project page. Replace before launch.",
      name: "Example Customer, Westhill",
    },
  },
  "pergola-assembly-example": {
    summary: "A flat-pack timber pergola delivered on three pallets, built and secured over a patio in Aberdeenshire.",
    problem: "The kit arrived with minimal instructions and the patio had a noticeable fall across it.",
    did: [
      "Set out the footprint and checked levels across the patio.",
      "Assembled the frame and packed the posts to sit true.",
      "Fixed and secured to suit local wind exposure.",
      "Cleared all packaging and swept the area.",
    ],
    result: "A square, level structure that looks like it was always meant to be there.",
    servicesUsed: ["garden-outdoor", "assembly-mounting"],
  },
  "tv-mounting-example": {
    summary: "A large screen mounted in a Bridge of Don living room with every cable out of sight.",
    problem: "The wall was plasterboard over dabs, and the owner did not want trunking on show.",
    did: [
      "Located the studs and used fixings suited to the wall build-up.",
      "Mounted the bracket at the agreed viewing height.",
      "Routed cables behind the plasterboard to the unit below.",
      "Reconnected the devices and tested everything.",
    ],
    result: "A level screen, invisible cables and a tidy media unit underneath.",
    servicesUsed: ["assembly-mounting", "home-maintenance"],
  },
  "shelving-example": {
    summary: "Three oak shelves fitted into an uneven alcove in Kingswells.",
    problem: "Neither alcove wall was square, so off-the-shelf brackets left visible gaps.",
    did: ["Measured and scribed each shelf to the wall.", "Fitted concealed supports.", "Levelled and finished the edges."],
    result: "Shelves that sit tight to the wall and look built in.",
    servicesUsed: ["assembly-mounting", "home-maintenance"],
  },
};

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    if (!projects.some((p) => p.slug === params.slug)) throw notFound();
    return null;
  },
  head: ({ params }) => {
    const project = projects.find((p) => p.slug === params.slug);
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
  const { slug } = Route.useParams();
  const project = projects.find((p) => p.slug === slug)!;
  const detail = details[slug]!;
  const used = detail.servicesUsed
    .map((s) => services.find((x) => x.slug === s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <SiteLayout>
      <section className="border-b border-border">
        <div className="shell pt-10 pb-14 md:pt-14">
          <nav aria-label="Breadcrumb" className="mb-10 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <span aria-hidden>/</span>
            <Link to="/projects" className="hover:text-foreground">Our Work</Link>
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
            <p className="max-w-[46ch] text-[1.05rem] leading-relaxed text-muted-foreground lg:pb-2">{detail.summary}</p>
          </div>

          <div className="media-frame mt-12 aspect-[16/9]">
            <img src={project.image} alt={project.title} className="size-full object-cover" />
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
            <p className="mt-5 text-[1.02rem] leading-relaxed text-muted-foreground">{detail.problem}</p>
          </div>
          <div>
            <p className="eyebrow">What we did</p>
            <ul className="mt-5 space-y-4">
              {detail.did.map((d, i) => (
                <li key={d} className="grid grid-cols-[2rem_1fr] gap-2 text-[1.02rem] leading-relaxed">
                  <span className="font-display text-copper">0{i + 1}</span>
                  <span className="text-muted-foreground">{d}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">The result</p>
            <p className="mt-5 text-[1.02rem] leading-relaxed text-muted-foreground">{detail.result}</p>
            <div className="mt-8">
              <ButtonLink to="/quote" variant="outline">Tell Alin about a similar job</ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHead eyebrow="Gallery" title="From the day." />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {project.gallery.map((g, i) => (
            <div key={i} className={`media-frame ${i === 0 ? "md:col-span-2 aspect-[16/9]" : "aspect-[4/3]"}`}>
              <img src={g} alt="" loading="lazy" className="reveal-img size-full object-cover" />
            </div>
          ))}
        </div>
      </Section>

      {detail.testimonial && (
        <Section>
          <figure className="mx-auto max-w-[46ch] text-center">
            <div className="mx-auto flex w-fit gap-0.5 text-copper">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-3.5 fill-current" />
              ))}
            </div>
            <blockquote className="display-md mt-8">{detail.testimonial.body}</blockquote>
            <figcaption className="eyebrow mt-8">{detail.testimonial.name} · Sample review</figcaption>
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
              Alin Stoica handles home repairs and improvements alongside home networking, so a job can move
              between the two without a second contractor. Quotes are written, timings are agreed and work is
              photographed when finished.
            </p>
            <div className="mt-8">
              <ButtonLink to="/about" variant="outline">About Alin</ButtonLink>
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
          action={<ButtonLink to="/projects" variant="ghost">All projects</ButtonLink>}
        />
        <div className="mt-12">
          <RelatedProjects exclude={slug} />
        </div>
      </Section>

      <FinalCta
        title="Have a similar job?"
        body="Tell Alin about it — a short description, a postcode and a photo or two is plenty to start with."
      />
    </SiteLayout>
  );
}
