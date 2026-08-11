import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHero, Section } from "@/components/site/blocks";

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: [
      { title: "Cookie Policy | Stoica Home Services" },
      {
        name: "description",
        content: "How Stoica Home Services uses cookies on stoicahomeservices.co.uk.",
      },
      { property: "og:title", content: "Cookie Policy | Stoica Home Services" },
      {
        property: "og:description",
        content: "Essential cookies for security and admin sign-in on the Stoica Home Services website.",
      },
    ],
  }),
  component: CookiesPage,
});

function CookiesPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Legal"
        title="Cookie policy."
        intro="What cookies this website uses, and why. Kept short and accurate."
        crumbs={[{ label: "Cookies" }]}
      />
      <Section>
        <div className="max-w-[68ch] space-y-8 text-[1.02rem] leading-relaxed text-muted-foreground">
          <p>
            Stoica Home Services uses a minimal set of cookies so the site and admin area can work securely. There is no
            advertising cookie stack, and no third-party marketing trackers are loaded on the public pages.
          </p>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Essential cookies</h2>
            <p>These are required for the website to function and cannot be switched off from within the site:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <span className="text-foreground">Session / authentication cookies</span> — used only when someone signs
                in to the private admin area, so the session stays secure over HTTPS.
              </li>
              <li>
                <span className="text-foreground">Security cookies</span> — help protect forms and signed-in sessions
                against common web attacks.
              </li>
            </ul>
            <p>Browsing the public pages (services, projects, quote request, contact) does not require an account cookie.</p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Analytics and marketing</h2>
            <p>
              Optional analytics or marketing cookies are not currently used. If that changes, this page will be updated
              first and a consent choice will be offered where the law requires it.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Managing cookies</h2>
            <p>
              You can clear or block cookies in your browser settings at any time. Blocking essential cookies will stop
              admin sign-in from working; public browsing remains available.
            </p>
            <p>
              More about how personal information is handled is in the{" "}
              <a href="/privacy" className="text-foreground underline-offset-4 hover:underline">
                privacy policy
              </a>
              .
            </p>
            <p className="text-sm">Last updated: August 2026</p>
          </section>
        </div>
      </Section>
    </SiteLayout>
  );
}
