import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, Mail, MessageCircle } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ButtonLink, FinalCta, PageHero, Section, SectionHead } from "@/components/site/blocks";
import { business } from "@/data/mock";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Stoica Home Services — Aberdeen" },
      { name: "description", content: "Call, email or message Stoica Home Services in Aberdeen. Send a short description of the job and photos if they help." },
      { property: "og:title", content: "Contact | Stoica Home Services, Aberdeen" },
      { property: "og:description", content: "Phone, email or WhatsApp — or use the full quote request for a more detailed enquiry." },
    ],
  }),
  component: ContactPage,
});

const fieldClass =
  "min-h-[48px] w-full rounded-sm border border-border bg-background px-4 py-3 text-[1rem] outline-none transition-colors focus:border-primary";

function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Contact"
        title="Get in touch."
        intro="A short message is enough to start. For anything with a few moving parts, the quote request captures more detail in one go."
        crumbs={[{ label: "Contact" }]}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <p className="eyebrow">Direct</p>
            <div className="mt-5 divide-y divide-border border-y border-border">
              <a href={`tel:${business.phone.replace(/\s/g, "")}`} className="flex min-h-[68px] items-center gap-4 py-4">
                <Phone className="size-4 shrink-0 text-copper" />
                <span>
                  <span className="block font-display text-[1.15rem] tracking-[-0.02em]">{business.phoneLabel}</span>
                  <span className="text-sm text-muted-foreground">Tap to call — placeholder number</span>
                </span>
              </a>
              <a href={`mailto:${business.email}`} className="flex min-h-[68px] items-center gap-4 py-4">
                <Mail className="size-4 shrink-0 text-copper" />
                <span>
                  <span className="block font-display text-[1.15rem] tracking-[-0.02em]">{business.email}</span>
                  <span className="text-sm text-muted-foreground">Email enquiries</span>
                </span>
              </a>
              <div className="flex min-h-[68px] items-center gap-4 py-4">
                <MessageCircle className="size-4 shrink-0 text-copper" />
                <span>
                  <span className="block font-display text-[1.15rem] tracking-[-0.02em]">WhatsApp {business.whatsapp}</span>
                  <span className="text-sm text-muted-foreground">Handy for sending photos of the job</span>
                </span>
              </div>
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
            <p className="mt-4 text-sm text-muted-foreground">Placeholder hours for the prototype.</p>

            <p className="eyebrow mt-12">Service area</p>
            <p className="mt-3 max-w-[38ch] text-[1rem] text-muted-foreground">
              {business.area}. Travel further afield is confirmed at quotation.
            </p>
          </div>

          <div className="border border-border bg-surface p-8 md:p-10">
            {sent ? (
              <div className="py-10 text-center">
                <p className="eyebrow">Message ready</p>
                <h2 className="display-md mt-4">Thank you.</h2>
                <p className="mx-auto mt-4 max-w-[36ch] text-muted-foreground">
                  This is a prototype, so nothing has been sent. In production this message would reach Alin
                  directly.
                </p>
                <div className="mt-8 flex justify-center">
                  <ButtonLink to="/quote" variant="outline">Try the full quote flow</ButtonLink>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
              >
                <h2 className="display-md">Send a short message</h2>
                <p className="mt-3 text-sm text-muted-foreground">Prototype form — submissions are not sent.</p>
                <div className="mt-8 space-y-5">
                  <div>
                    <label htmlFor="name" className="eyebrow">Name</label>
                    <input id="name" className={`${fieldClass} mt-2`} placeholder="Your name" />
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="phone" className="eyebrow">Phone</label>
                      <input id="phone" className={`${fieldClass} mt-2`} placeholder="07…" />
                    </div>
                    <div>
                      <label htmlFor="email" className="eyebrow">Email</label>
                      <input id="email" type="email" className={`${fieldClass} mt-2`} placeholder="you@example.co.uk" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="message" className="eyebrow">What's the job?</label>
                    <textarea
                      id="message"
                      rows={5}
                      className={`${fieldClass} mt-2 resize-none`}
                      placeholder="Tell Alin what's happening or what you'd like done."
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="mt-8 inline-flex min-h-[48px] w-full items-center justify-center rounded-sm bg-primary px-6 text-[0.8rem] font-medium tracking-[0.12em] text-primary-foreground uppercase transition-colors hover:bg-stone-deep"
                >
                  Send message
                </button>
              </form>
            )}
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHead
          eyebrow="More detail?"
          title="Use the quote request."
          intro="Six short steps covering the job, the location, photos and how you'd like to be contacted."
          action={<ButtonLink to="/quote" variant="ghost">Start a request</ButtonLink>}
        />
      </Section>

      <FinalCta />
    </SiteLayout>
  );
}
