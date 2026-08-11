import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHero, Section } from "@/components/site/blocks";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | Stoica Home Services" },
      {
        name: "description",
        content:
          "How Stoica Home Services collects, uses and stores personal information from enquiries and website visitors in Aberdeen.",
      },
      { property: "og:title", content: "Privacy Policy | Stoica Home Services" },
      {
        property: "og:description",
        content: "Privacy information for customers and website visitors of Stoica Home Services.",
      },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Legal"
        title="Privacy policy."
        intro="Plain explanation of how Stoica Home Services handles personal information when you get in touch or use this website."
        crumbs={[{ label: "Privacy" }]}
      />
      <Section>
        <div className="max-w-[68ch] space-y-8 text-[1.02rem] leading-relaxed text-muted-foreground">
          <p>
            Stoica Home Services is operated by Viorel Alin Stoica, trading as Stoica Home Services, based in Aberdeen,
            United Kingdom. This policy explains what information is collected, why it is needed, and how long it is kept.
          </p>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Who is responsible</h2>
            <p>
              For data protection purposes, the controller is Viorel Alin Stoica trading as Stoica Home Services. Contact
              details are on the{" "}
              <a href="/contact" className="text-foreground underline-offset-4 hover:underline">
                contact page
              </a>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">What is collected</h2>
            <p>Information you choose to send when requesting a quote, sending a message, or leaving a review, which may include:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>Name and preferred contact method</li>
              <li>Phone number, email address, and WhatsApp number where provided</li>
              <li>Job location, postcode, and description of the work</li>
              <li>Photographs of the job if you attach them</li>
              <li>Any notes needed to prepare a quotation or carry out agreed work</li>
            </ul>
            <p>
              The website also uses a small number of essential technical cookies for security and admin sign-in. See the{" "}
              <a href="/cookies" className="text-foreground underline-offset-4 hover:underline">
                cookie policy
              </a>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">How it is used</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>To reply to enquiries and arrange site visits where needed</li>
              <li>To prepare written quotations and carry out booked work</li>
              <li>To keep ordinary business records (invoices, job notes, warranties)</li>
              <li>To moderate and publish customer reviews you submit for the website</li>
            </ul>
            <p>Details are not sold, rented, or shared for marketing lists.</p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Legal basis</h2>
            <p>
              Enquiries and booked work are handled on the basis of taking steps at your request before a contract, and
              performing a contract once work is agreed. Business record-keeping is handled where there is a legitimate
              interest in running the business lawfully and keeping accurate accounts. Website security cookies are
              necessary for the service to operate.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">How long it is kept</h2>
            <p>
              Enquiry messages that do not lead to work are usually kept for up to 24 months, then deleted unless there is
              a clear reason to retain them (for example an ongoing discussion). Records tied to quoted or completed work
              are retained for up to six years to meet normal UK tax and accounting needs, then securely deleted or
              anonymised.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Sharing</h2>
            <p>
              Information stays with Stoica Home Services except where a trusted provider is needed to run the website or
              email (for example hosting), or where disclosure is required by law. Providers are expected to process data
              only on instruction and with appropriate security.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Your rights</h2>
            <p>
              You can ask for a copy of the personal information held about you, ask for corrections, or ask for deletion
              where there is no longer a need to keep it. To exercise those rights, email the address on the contact page.
              You may also contact the Information Commissioner&apos;s Office (ICO) if you are unhappy with how a request
              was handled.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="display-md text-foreground">Updates</h2>
            <p>This policy may be updated when the website or working practices change. The latest version is always published on this page.</p>
            <p className="text-sm">Last updated: August 2026</p>
          </section>
        </div>
      </Section>
    </SiteLayout>
  );
}
