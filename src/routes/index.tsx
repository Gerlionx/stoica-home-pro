import { createFileRoute, Link, useLoaderData } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { EnlargeableImage } from "@/components/site/ImageLightbox";
import { OwnerPortrait } from "@/components/site/OwnerPortrait";
import {
  ButtonLink,
  Faq,
  FinalCta,
  ProcessBlock,
  ProjectCard,
  ReviewsBlock,
  Section,
  SectionHead,
  TrustBlock,
} from "@/components/site/blocks";
import { business as fallbackBusiness, img, problems } from "@/data/mock";
import { fetchSiteSettingsFn } from "@/lib/content";

export const Route = createFileRoute("/")({
  loader: async () => {
    const siteSettings = await fetchSiteSettingsFn();
    return { siteSettings };
  },
  head: ({ loaderData }) => {
    const settings = loaderData?.siteSettings;
    return {
      meta: [
        { title: settings?.homepageSeoTitle || "Stoica Home Services — Home, Garden & Connectivity in Aberdeen" },
        {
          name: "description",
          content:
            settings?.homepageSeoDescription ||
            "Home repairs, painting, assembly and garden jobs plus Wi-Fi, Ethernet and home networking across Aberdeen. Owner-operated by Alin Stoica.",
        },
        { property: "og:title", content: "Stoica Home Services — Aberdeen" },
        {
          property: "og:description",
          content:
            "Practical solutions for a better home. Repairs, painting, assembly, garden work and home connectivity across Aberdeen.",
        },
      ],
    };
  },
  component: HomePage,
});

const gateways = [
  {
    name: "Home",
    to: "/services/$slug" as const,
    slug: "home-maintenance",
    copy: "Repairs, painting, mounting, assembly and everyday maintenance.",
    fallback: img.serviceHome,
    settingKey: "homepageGatewayHomeImageUrl" as const,
  },
  {
    name: "Garden",
    to: "/services/$slug" as const,
    slug: "garden-outdoor",
    copy: "Outdoor assembly, maintenance and practical garden jobs.",
    fallback: img.workPergola,
    settingKey: "homepageGatewayGardenImageUrl" as const,
  },
  {
    name: "Connectivity",
    to: "/services/$slug" as const,
    slug: "wifi-home-networking",
    copy: "Wi-Fi problems, Ethernet, home networking and internet beyond the house.",
    fallback: img.serviceConnectivity,
    settingKey: "homepageGatewayConnectivityImageUrl" as const,
  },
];

const scenarios = [
  { place: "Upstairs", note: "Coverage that survives the stairs and thick walls." },
  { place: "Home office", note: "Calls that don't drop halfway through." },
  { place: "Gaming room", note: "A wired connection where it counts." },
  { place: "Garden office", note: "A garden room that works like a room." },
  { place: "Detached garage", note: "Connection beyond the back door." },
  { place: "Workshop", note: "Enough signal for cameras and a laptop." },
];

function HomePage() {
  const [active, setActive] = useState(0);
  const { siteSettings } = Route.useLoaderData();
  const { business, projects, faqs } = useLoaderData({ from: "__root__" });
  const heroTitle = siteSettings?.homepageHeroTitle;
  const heroIntro = siteSettings?.homepageHeroIntro;
  const faqItems = faqs.map((f) => ({ q: f.question, a: f.answer }));
  const ownerPhoto = siteSettings?.ownerPhotoUrl || img.alinPortrait;
  const heroImage = siteSettings?.homepageHeroImageUrl || img.heroHome;
  const connectivityFeatureImage = siteSettings?.homepageConnectivityFeatureImageUrl || img.workWifi;
  const gatewayImages = gateways.map((g) => ({
    ...g,
    image: (siteSettings?.[g.settingKey] as string | null | undefined) || g.fallback,
  }));

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="border-b border-border">
        <div className="shell grid gap-12 pt-14 pb-16 lg:grid-cols-[1.05fr_1fr] lg:items-end lg:gap-16 lg:pt-20 lg:pb-24">
          <div>
            <p className="eyebrow">Aberdeen &amp; surrounding areas</p>
            <h1 className="display-xl mt-6">
              {heroTitle ?? (
                <>
                  Practical solutions
                  <br />
                  for a better home.
                </>
              )}
            </h1>
            <p className="mt-8 max-w-[48ch] text-[1.1rem] leading-relaxed text-muted-foreground">
              {heroIntro ||
                "Home repairs, improvements, painting and practical jobs — plus Wi-Fi, Ethernet and home networking across Aberdeen. One person, one point of contact."}
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/quote">Request a quote</ButtonLink>
              <ButtonLink to="/projects" variant="outline">Explore our work</ButtonLink>
            </div>
            <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-2 border-t border-border pt-6 text-sm text-muted-foreground">
              <li>Owner-operated</li>
              <li>Local to Aberdeen</li>
              <li>Straightforward quotations</li>
            </ul>
          </div>

          <div className="relative">
            <div className="media-frame-fit">
              <EnlargeableImage
                src={heroImage}
                alt="Fitting an oak shelf in a bright Aberdeen home"
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-4">
              {["Home", "Garden", "Connectivity"].map((w) => (
                <span key={w} className="eyebrow border-t border-foreground/20 pt-3">{w}.</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Gateways */}
      <Section>
        <SectionHead
          eyebrow="What can we help with?"
          title="Three sides of the same job list."
          intro="Most homes need a bit of everything. Rather than calling three different people, it can all come through one conversation."
          action={<ButtonLink to="/services" variant="ghost">All services</ButtonLink>}
        />
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {gatewayImages.map((g) => (
            <Link
              key={g.name}
              to={g.to}
              params={{ slug: g.slug }}
              className="group flex flex-col"
            >
              <div className="overflow-hidden rounded-sm">
                <img
                  src={g.image}
                  alt={g.name}
                  loading="lazy"
                  className="media-photo-fluid transition duration-700 ease-out group-hover:scale-[1.02]"
                />
              </div>
              <h3 className="display-md mt-6">{g.name}.</h3>
              <p className="mt-3 max-w-[30ch] text-[0.98rem] leading-relaxed text-muted-foreground">{g.copy}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-[0.78rem] font-medium tracking-[0.12em] uppercase">
                Explore
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* Problem-first */}
      <Section tone="surface">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <p className="eyebrow">Not sure what service you need?</p>
            <h2 className="display-lg mt-5 max-w-[14ch]">Just tell us the problem.</h2>
            <p className="mt-6 max-w-[42ch] text-[1.05rem] leading-relaxed text-muted-foreground">
              You don't have to know what the technical solution is called, or which trade it belongs to.
              Describe it in your own words and it gets worked out from there.
            </p>
            <div className="mt-8">
              <ButtonLink to="/quote">Tell Alin what you need</ButtonLink>
            </div>
          </div>

          <div>
            <ul className="divide-y divide-border border-y border-border">
              {problems.map((p, i) => (
                <li key={p}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    className={`flex min-h-[60px] w-full items-center justify-between gap-6 py-4 text-left font-display text-[1.15rem] tracking-[-0.02em] transition-colors md:text-[1.35rem] ${
                      active === i ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    <span>“{p}”</span>
                    <ArrowRight
                      className={`size-4 shrink-0 transition-all ${active === i ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`}
                    />
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-muted-foreground">
              Any of these sound familiar? That's enough detail to start with.
            </p>
          </div>
        </div>
      </Section>

      {/* Connectivity feature */}
      <section className="bg-stone-deep text-primary-foreground">
        <div className="shell py-20 md:py-28">
          <div className="grid gap-6 border-t border-primary-foreground/20 pt-8 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="eyebrow text-primary-foreground/50">Connectivity</p>
              <h2 className="display-lg mt-4 max-w-[16ch]">
                Your home should be connected wherever you need it.
              </h2>
            </div>
            <ButtonLink to="/services/$slug" params={{ slug: "wifi-home-networking" }} variant="light">
              Wi-Fi &amp; networking
            </ButtonLink>
          </div>

          <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <div>
              <p className="text-[1.15rem] leading-relaxed text-primary-foreground/80">
                Weak signal? Dropped connections? Wi-Fi that never reaches the room where you actually
                need it? The house gets assessed first, then a practical wired or wireless solution is
                recommended — explained without the jargon.
              </p>
              <div className="media-frame-fit mt-10">
                <EnlargeableImage
                  src={connectivityFeatureImage}
                  alt="Discreet wall-mounted access point"
                />
              </div>
            </div>

            <ul className="divide-y divide-primary-foreground/15 border-y border-primary-foreground/15">
              {scenarios.map((s, i) => (
                <li key={s.place} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5">
                  <span className="font-display text-sm text-primary-foreground/40">0{i + 1}</span>
                  <div>
                    <p className="font-display text-[1.2rem] tracking-[-0.02em]">{s.place}</p>
                    <p className="mt-1 text-sm text-primary-foreground/60">{s.note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Recent work */}
      <Section>
        <SectionHead
          eyebrow="Recent work"
          title="Work around Aberdeen."
          intro="Real jobs, photographed on completion. Every project page explains the problem, the approach and the result."
          action={<ButtonLink to="/projects" variant="ghost">All projects</ButtonLink>}
        />
        <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {projects.slice(0, 5).map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
          <div className="flex flex-col justify-end border-t border-border pt-6">
            <h3 className="display-md max-w-[12ch]">Your job could be next.</h3>
            <p className="mt-3 text-sm text-muted-foreground">
              Send a description and a couple of photos to get started.
            </p>
            <div className="mt-6">
              <ButtonLink to="/quote" variant="outline">Request a quote</ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      {/* Meet Alin */}
      <Section tone="surface">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,19rem)_1fr] lg:gap-16 xl:gap-20">
          <OwnerPortrait src={ownerPhoto} alt="Alin Stoica, owner of Stoica Home Services" size="md" />
          <div className="flex flex-col justify-center">
            <p className="eyebrow">Meet Alin</p>
            <h2 className="display-lg mt-5 max-w-[16ch]">The person you speak to is the person doing the work.</h2>
            <div className="mt-6 space-y-4 text-[1.05rem] leading-relaxed text-muted-foreground">
              <p>
                Stoica Home Services is owner-operated. There's no call centre, no rotating team and no
                one passing your job along. You explain what's needed, and the same person turns up and
                does it.
              </p>
              <p>
                The mix is unusual on purpose: practical household work alongside home networking. Most
                handymen don't do Wi-Fi. Most network installers won't hang your shelves.
              </p>
            </div>
            <div className="mt-8">
              <ButtonLink to="/about" variant="outline">More about Alin</ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      {/* Why choose */}
      <Section>
        <SectionHead eyebrow="Why choose Stoica" title="Quietly organised, start to finish." />
        <div className="mt-12">
          <TrustBlock />
        </div>
      </Section>

      {/* Process */}
      <Section tone="surface">
        <SectionHead eyebrow="How it works" title="Four steps, no mystery." />
        <div className="mt-12">
          <ProcessBlock />
        </div>
      </Section>

      {/* Reviews */}
      <Section>
        <SectionHead
          eyebrow="Customer reviews"
          title="What customers say."
          intro="Real feedback from jobs around Aberdeen — home repairs, garden work and connectivity."
          action={
            <div className="flex flex-wrap gap-x-6 gap-y-2 md:justify-end">
              <ButtonLink to="/reviews" variant="ghost">
                All reviews
              </ButtonLink>
              <ButtonLink to="/reviews" hash="leave-a-review" variant="outline">
                Leave a review
              </ButtonLink>
            </div>
          }
        />
        <div className="mt-12">
          <ReviewsBlock limit={6} />
        </div>
      </Section>

      {/* FAQ preview */}
      <Section tone="surface">
        <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div>
            <p className="eyebrow">Common questions</p>
            <h2 className="display-lg mt-5 max-w-[12ch]">Good to know.</h2>
            <div className="mt-8">
              <ButtonLink to="/faq" variant="outline">All questions</ButtonLink>
            </div>
          </div>
          <Faq items={faqItems.slice(0, 6)} />
        </div>
      </Section>

      <FinalCta />
      <div className="sr-only">
        Contact {business?.name ?? fallbackBusiness.name} on {business?.phoneLabel ?? fallbackBusiness.phoneLabel}.
      </div>
    </SiteLayout>
  );
}
