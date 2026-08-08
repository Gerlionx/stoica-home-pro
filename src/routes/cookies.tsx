import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHero, Section } from "@/components/site/blocks";

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: [
      { title: "Cookie Policy | Stoica Home Services" },
      { name: "description", content: "How cookies would be used on the Stoica Home Services website. Placeholder content for the design prototype." },
      { property: "og:title", content: "Cookie Policy | Stoica Home Services" },
      { property: "og:description", content: "Placeholder cookie information to be replaced before launch." },
    ],
  }),
  component: () => (
    <SiteLayout>
      <PageHero eyebrow="Legal" title="Cookie policy." intro="Placeholder content for the prototype. Actual cookie usage will be documented once analytics and forms are implemented." crumbs={[{ label: "Cookies" }]} />
      <Section>
        <div className="max-w-[68ch] space-y-6 text-[1.02rem] leading-relaxed text-muted-foreground">
          <p>This prototype does not set any cookies. The following describes the categories expected in the production site.</p>
          <h2 className="display-md text-foreground">Essential</h2>
          <p>Required for the site to function, such as remembering progress through a quote request.</p>
          <h2 className="display-md text-foreground">Analytics</h2>
          <p>Optional measurement of which pages are useful. This will only run with consent.</p>
          <h2 className="display-md text-foreground">Managing cookies</h2>
          <p>A consent control will be added during production development, alongside instructions for changing your choice later.</p>
        </div>
      </Section>
    </SiteLayout>
  ),
});
