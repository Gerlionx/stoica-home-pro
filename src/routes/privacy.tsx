import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHero, Section } from "@/components/site/blocks";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | Stoica Home Services" },
      { name: "description", content: "How Stoica Home Services handles enquiry information. Placeholder policy content for the design prototype." },
      { property: "og:title", content: "Privacy Policy | Stoica Home Services" },
      { property: "og:description", content: "Placeholder privacy content to be replaced with a reviewed policy before launch." },
    ],
  }),
  component: () => (
    <SiteLayout>
      <PageHero eyebrow="Legal" title="Privacy policy." intro="Placeholder content for the prototype. A reviewed policy will replace this before launch." crumbs={[{ label: "Privacy" }]} />
      <Section>
        <div className="max-w-[68ch] space-y-6 text-[1.02rem] leading-relaxed text-muted-foreground">
          <p>This page describes how enquiry information would be handled by Stoica Home Services. The wording below is placeholder text written for layout purposes only.</p>
          <h2 className="display-md text-foreground">What is collected</h2>
          <p>Information you submit through a quote request or contact form: your name, contact details, the location of the job and any photographs you choose to attach.</p>
          <h2 className="display-md text-foreground">How it is used</h2>
          <p>Only to respond to your enquiry, prepare a quote and carry out agreed work. Details are not sold or shared for marketing.</p>
          <h2 className="display-md text-foreground">How long it is kept</h2>
          <p>Retention periods will be confirmed before launch, along with the process for requesting deletion of your information.</p>
          <h2 className="display-md text-foreground">Contact</h2>
          <p>Questions about this policy can be sent to the email address listed on the contact page.</p>
        </div>
      </Section>
    </SiteLayout>
  ),
});
