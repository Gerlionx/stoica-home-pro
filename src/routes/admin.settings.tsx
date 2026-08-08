import { createFileRoute } from "@tanstack/react-router";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import { business } from "@/data/mock";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({
    meta: [
      { title: "Business details | Stoica Admin" },
      { name: "description", content: "Business settings prototype." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Business details | Stoica Admin" },
      { property: "og:description", content: "Business settings prototype." },
    ],
  }),
  component: AdminSettings,
});

const verification = ["Public liability insurance", "Qualifications", "Trade memberships"];

function AdminSettings() {
  return (
    <AdminLayout>
      <AdminPageHeader title="Business details" subtitle="Used across the website footer, contact page and structured data." actions={<AdminButton>Save changes</AdminButton>} />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="space-y-5 rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Business</h2>
          <Field label="Business name"><input className={inputClass} defaultValue={business.name} /></Field>
          <Field label="Owner"><input className={inputClass} defaultValue={business.owner} /></Field>
          <Field label="Domain"><input className={inputClass} defaultValue={business.domain} /></Field>
          <Field label="Service area"><input className={inputClass} defaultValue={business.area} /></Field>
        </section>
        <section className="space-y-5 rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Contact</h2>
          <Field label="Phone"><input className={inputClass} defaultValue={business.phoneLabel} /></Field>
          <Field label="Email"><input className={inputClass} defaultValue={business.email} /></Field>
          <Field label="WhatsApp"><input className={inputClass} defaultValue={business.whatsapp} /></Field>
          <Field label="Social links" hint="One per line."><textarea rows={3} className={`${inputClass} resize-none`} placeholder="https://" /></Field>
        </section>
        <section className="space-y-4 rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Operating hours</h2>
          {business.hours.map((h) => (
            <div key={h.day} className="grid gap-3 sm:grid-cols-2">
              <input className={inputClass} defaultValue={h.day} />
              <input className={inputClass} defaultValue={h.time} />
            </div>
          ))}
        </section>
        <section className="rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Verification</h2>
          <p className="mt-1 text-sm text-muted-foreground">Left blank on purpose. Nothing is published until confirmed.</p>
          <div className="mt-4 space-y-4">
            {verification.map((v) => (
              <Field key={v} label={v} hint="Awaiting confirmation."><input className={inputClass} placeholder="Not yet provided" /></Field>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
