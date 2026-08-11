import { createFileRoute, useLoaderData } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, Mail, MessageCircle, MapPin } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ButtonLink, Faq, FinalCta, PageHero, Section, SectionHead } from "@/components/site/blocks";
import { LocationMap, formatBusinessAddress } from "@/components/site/LocationMap";
import { business as fallbackBusiness } from "@/data/mock";
import { createEnquiryFn } from "@/lib/content";
import { whatsappHref } from "@/lib/contact-links";

export const Route = createFileRoute("/contact")({
  loader: async () => {
    const { fetchSiteSettingsFn } = await import("@/lib/content");
    const siteSettings = await fetchSiteSettingsFn();
    return { siteSettings };
  },
  head: () => ({
    meta: [
      {
        title: "Contact Alin Stoica — Telecoms, Home & Garden | Stoica Home Services, Aberdeen",
      },
      {
        name: "description",
        content:
          "Speak directly with Alin Stoica in Aberdeen — telecommunications engineer with Openreach network experience, plus practical home, interior and garden work. Call, email or send a short message.",
      },
      { property: "og:title", content: "Contact | Stoica Home Services, Aberdeen" },
      {
        property: "og:description",
        content:
          "Owner-operated. Telecoms and networking background, plus painting, repairs and garden work — one conversation.",
      },
    ],
  }),
  component: ContactPage,
});

const fieldClass =
  "min-h-[48px] w-full rounded-sm border border-border bg-background px-4 py-3 text-[1rem] outline-none transition-colors focus:border-primary";

const defaultExperiencePoints = [
  {
    title: "Telecommunications & networking",
    body: "More than ten years in telecoms and networking. Much of the last decade has been spent on Openreach network infrastructure across Scotland and the wider UK — including exchange and central telecoms sites, with fibre work underground and overground.",
  },
  {
    title: "Home connectivity",
    body: "The same discipline applied to houses and small premises: Wi-Fi that actually reaches, Ethernet and data cabling, garden-office links, and tidy routes that don’t fight the building.",
  },
  {
    title: "Interior & outdoor work",
    body: "Painting, plastering and finishing, everyday repairs, assembly and mounting, plus practical garden and outdoor jobs. Useful when a visit needs more than one trade’s worth of tasks.",
  },
];

function ContactPage() {
  const { business: dbBusiness, faqs } = useLoaderData({ from: "__root__" });
  const { siteSettings } = Route.useLoaderData();
  const contactPage = siteSettings?.pagesJson?.contact;
  const experiencePoints =
    contactPage?.experience?.length ? contactPage.experience : defaultExperiencePoints;
  const heroTitle = contactPage?.heroTitle || "Speak to the person who does the work.";
  const heroIntro =
    contactPage?.heroIntro ||
    "Alin Stoica — telecommunications engineer and owner-operator. Networking done properly, plus the practical home and garden jobs that usually sit on the same list.";
  const bodyIntro =
    contactPage?.bodyIntro ||
    "Customers get one point of contact from first message to finished job. The networking side comes from a long run of real telecoms work; the rest is careful, ordinary craft around the house and garden — without the hard sell.";
  const business = dbBusiness
    ? {
        ...fallbackBusiness,
        ...dbBusiness,
        area: dbBusiness.areaSummary,
        addressLine1: dbBusiness.addressLine1 ?? fallbackBusiness.addressLine1,
        addressCity: dbBusiness.addressCity ?? fallbackBusiness.addressCity,
        addressPostcode: dbBusiness.addressPostcode ?? fallbackBusiness.addressPostcode,
        addressCountry: dbBusiness.addressCountry ?? fallbackBusiness.addressCountry,
        mapLat: dbBusiness.mapLat ?? fallbackBusiness.mapLat,
        mapLng: dbBusiness.mapLng ?? fallbackBusiness.mapLng,
      }
    : fallbackBusiness;
  const address = formatBusinessAddress(business);
  const whatsappLink = whatsappHref(business.whatsapp);
  const faqItems = faqs.map((f) => ({ q: f.question, a: f.answer }));
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      setError("Please add your name and a short description of the job.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await createEnquiryFn({
        data: {
          name: form.name.trim(),
          problem: form.message.trim(),
          phone: form.phone.trim() || undefined,
          email: form.email.trim() || undefined,
          preferredContact: form.phone.trim() ? "Phone" : form.email.trim() ? "Email" : undefined,
        },
      });
      setSent(true);
    } catch {
      setError("Something went wrong sending your message. Please try calling or emailing instead.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Contact"
        title={heroTitle}
        intro={heroIntro}
        crumbs={[{ label: "Contact" }]}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:items-start">
          <div>
            <p className="eyebrow">Who you’re contacting</p>
            <h2 className="display-lg mt-5 max-w-[16ch]">Experienced where it counts.</h2>
            <p className="mt-6 max-w-[46ch] text-[1.05rem] leading-relaxed text-muted-foreground">
              {bodyIntro}
            </p>
            <div className="mt-10 space-y-8 border-t border-border pt-8">
              {experiencePoints.map((point) => (
                <div key={point.title}>
                  <h3 className="font-display text-[1.15rem] tracking-[-0.02em]">{point.title}</h3>
                  <p className="mt-2 max-w-[44ch] text-[0.98rem] leading-relaxed text-muted-foreground">{point.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-10 max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
              Materials can be yours or sourced for you — both are fine, and it’s agreed in the quote. Common questions
              are answered below if you’d rather check before writing.
            </p>
          </div>

          <div className="border border-border bg-surface p-6 sm:p-8 md:p-10">
            {sent ? (
              <div className="py-10 text-center">
                <p className="eyebrow">Message sent</p>
                <h2 className="display-md mt-4">Thank you.</h2>
                <p className="mx-auto mt-4 max-w-[36ch] text-muted-foreground">
                  Your message has been received. Alin will get back to you using your preferred contact method.
                </p>
                <div className="mt-8 flex justify-center">
                  <ButtonLink to="/quote" variant="outline">
                    Try the full quote flow
                  </ButtonLink>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <h2 className="display-md">Send a short message</h2>
                <p className="mt-3 text-sm text-muted-foreground">
                  A sentence or two is enough to start. Photos help for networking, painting and repairs alike.
                </p>
                <div className="mt-8 space-y-5">
                  <div>
                    <label htmlFor="name" className="eyebrow">
                      Name
                    </label>
                    <input
                      id="name"
                      className={`${fieldClass} mt-2`}
                      placeholder="Your name"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    />
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="phone" className="eyebrow">
                        Phone
                      </label>
                      <input
                        id="phone"
                        className={`${fieldClass} mt-2`}
                        placeholder="07…"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="eyebrow">
                        Email
                      </label>
                      <input
                        id="email"
                        type="email"
                        className={`${fieldClass} mt-2`}
                        placeholder="you@example.co.uk"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="message" className="eyebrow">
                      What’s the job?
                    </label>
                    <textarea
                      id="message"
                      rows={5}
                      className={`${fieldClass} mt-2 resize-y`}
                      placeholder="Networking, painting, repairs, garden work — or a mix. Tell Alin what’s going on."
                      value={form.message}
                      onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    />
                  </div>
                </div>
                {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-8 inline-flex min-h-[48px] w-full items-center justify-center rounded-sm bg-primary px-6 text-[0.8rem] font-medium tracking-[0.12em] text-primary-foreground uppercase transition-colors hover:bg-stone-deep disabled:opacity-60"
                >
                  {submitting ? "Sending…" : "Send message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <p className="eyebrow">Direct</p>
            <div className="mt-5 divide-y divide-border border-y border-border">
              <a
                href={`tel:${business.phone.replace(/\s/g, "")}`}
                className="flex min-h-[68px] items-center gap-4 py-4"
              >
                <Phone className="size-4 shrink-0 text-copper" />
                <span>
                  <span className="block font-display text-[1.15rem] tracking-[-0.02em]">{business.phoneLabel}</span>
                  <span className="text-sm text-muted-foreground">Tap to call</span>
                </span>
              </a>
              <a href={`mailto:${business.email}`} className="flex min-h-[68px] items-center gap-4 py-4">
                <Mail className="size-4 shrink-0 text-copper" />
                <span>
                  <span className="block font-display text-[1.15rem] tracking-[-0.02em]">{business.email}</span>
                  <span className="text-sm text-muted-foreground">Email enquiries</span>
                </span>
              </a>
              {whatsappLink ? (
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[68px] items-center gap-4 py-4"
                >
                  <MessageCircle className="size-4 shrink-0 text-copper" />
                  <span>
                    <span className="block font-display text-[1.15rem] tracking-[-0.02em]">
                      WhatsApp {business.whatsapp}
                    </span>
                    <span className="text-sm text-muted-foreground">Tap to message · handy for photos</span>
                  </span>
                </a>
              ) : (
                <div className="flex min-h-[68px] items-center gap-4 py-4">
                  <MessageCircle className="size-4 shrink-0 text-copper" />
                  <span>
                    <span className="block font-display text-[1.15rem] tracking-[-0.02em]">
                      WhatsApp {business.whatsapp}
                    </span>
                    <span className="text-sm text-muted-foreground">Handy for sending photos of the job</span>
                  </span>
                </div>
              )}
              {address && (
                <div className="flex min-h-[68px] items-start gap-4 py-4">
                  <MapPin className="mt-1 size-4 shrink-0 text-copper" />
                  <span>
                    <span className="block font-display text-[1.15rem] tracking-[-0.02em]">{business.addressLine1}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {[business.addressCity, business.addressPostcode].filter(Boolean).join(", ")}
                      {business.addressCountry ? `, ${business.addressCountry}` : ""}
                    </span>
                  </span>
                </div>
              )}
            </div>

            <p className="eyebrow mt-12">Opening hours</p>
            <dl className="mt-5 divide-y divide-border border-y border-border">
              {business.hours.map((h) => (
                <div key={h.day} className="flex items-center justify-between py-3 text-[0.98rem]">
                  <dt className="text-muted-foreground">{h.day}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>

            <p className="eyebrow mt-12">Service area</p>
            <p className="mt-3 max-w-[38ch] text-[1rem] text-muted-foreground">
              {business.area}. Travel further afield is confirmed at quotation.
            </p>
          </div>

          {business.mapLat && business.mapLng ? (
            <div>
              <p className="eyebrow">Location</p>
              <h2 className="display-md mt-4 max-w-[16ch]">Based in Aberdeen.</h2>
              <p className="mt-4 max-w-[40ch] text-muted-foreground">
                {address}. Visits across Aberdeen and surrounding areas by arrangement.
              </p>
              <div className="mt-8">
                <LocationMap
                  lat={business.mapLat}
                  lng={business.mapLng}
                  label={address || "Stoica Home Services"}
                />
              </div>
            </div>
          ) : (
            <div>
              <p className="eyebrow">More detail?</p>
              <h2 className="display-md mt-4 max-w-[16ch]">Use the quote request.</h2>
              <p className="mt-4 max-w-[40ch] text-muted-foreground">
                Six short steps covering the job, the location, photos and how you’d like to be contacted.
              </p>
              <div className="mt-8">
                <ButtonLink to="/quote" variant="outline">
                  Start a request
                </ButtonLink>
              </div>
            </div>
          )}
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div>
            <p className="eyebrow">Quick answers</p>
            <h2 className="display-lg mt-5 max-w-[14ch]">Common questions.</h2>
            <p className="mt-5 max-w-[40ch] text-[1.05rem] leading-relaxed text-muted-foreground">
              Materials, coverage, networking and how quoting works — answered plainly before you send a message.
            </p>
            <div className="mt-8">
              <ButtonLink to="/faq" variant="outline">
                All questions
              </ButtonLink>
            </div>
          </div>
          <Faq items={faqItems} />
        </div>
      </Section>

      <Section tone="surface">
        <SectionHead
          eyebrow="More detail?"
          title="Use the quote request."
          intro="Six short steps covering the job, the location, photos and how you’d like to be contacted — including materials."
          action={
            <ButtonLink to="/quote" variant="ghost">
              Start a request
            </ButtonLink>
          }
        />
      </Section>

      <FinalCta />
    </SiteLayout>
  );
}
