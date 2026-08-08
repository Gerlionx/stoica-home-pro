import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminButton, AdminLayout, AdminPageHeader, Field, Toggle, inputClass } from "@/components/admin/AdminLayout";
import { mediaLibrary, projects, services } from "@/data/mock";

export const Route = createFileRoute("/admin/services/new")({
  head: () => ({
    meta: [
      { title: "New service | Stoica Admin" },
      { name: "description", content: "Create a new service page." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "New service | Stoica Admin" },
      { property: "og:description", content: "Create a new service page." },
    ],
  }),
  component: ServiceEditor,
});

const isNew = true;

function ServiceEditor() {
  const service = services.find((s) => s.slug === "wifi-home-networking")!;
  return (
    <AdminLayout>
      <AdminPageHeader
        title={isNew ? "New service" : service.title}
        subtitle={isNew ? "Create a service page." : "Editing a published service page."}
        actions={
          <>
            <AdminButton variant="outline">Save draft</AdminButton>
            <AdminButton variant="outline">Preview</AdminButton>
            <AdminButton>Publish</AdminButton>
          </>
        }
      />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="space-y-5 rounded-sm border border-border p-5">
            <Field label="Service name"><input className={inputClass} defaultValue={isNew ? "" : service.title} placeholder="e.g. Wi-Fi & home networking" /></Field>
            <Field label="Category">
              <select className={inputClass} defaultValue={isNew ? "Home" : service.family}>
                <option>Home</option><option>Garden</option><option>Connectivity</option>
              </select>
            </Field>
            <Field label="Short description" hint="Shown on cards and in the menu.">
              <input className={inputClass} defaultValue={isNew ? "" : service.short} />
            </Field>
            <Field label="Full description">
              <textarea rows={6} className={`${inputClass} resize-none`} defaultValue={isNew ? "" : "The house is assessed room by room, then a practical wired or wireless fix is recommended."} />
            </Field>
            <Field label="Customer problems addressed" hint="One per line — shown as the problem list.">
              <textarea rows={4} className={`${inputClass} resize-none`} defaultValue={isNew ? "" : "Wi-Fi doesn't reach upstairs\nDropped connections\nSlow gaming connection"} />
            </Field>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Images</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {mediaLibrary.slice(0, 4).map((m) => (
                <div key={m.name} className="media-frame aspect-square"><img src={m.src} alt="" loading="lazy" className="size-full object-cover" /></div>
              ))}
              <button type="button" className="grid aspect-square place-items-center rounded-sm border border-dashed border-border text-sm text-muted-foreground">+ Add</button>
            </div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">FAQ items</h2>
            <div className="mt-4 space-y-3">
              {["Will you sell me equipment I don't need?", "Do you work with my existing router?"].map((q) => (
                <div key={q} className="rounded-sm border border-border p-3">
                  <input className={inputClass} defaultValue={isNew ? "" : q} />
                  <textarea rows={2} className={`${inputClass} mt-2 resize-none`} placeholder="Answer" />
                </div>
              ))}
              <AdminButton variant="outline">Add FAQ item</AdminButton>
            </div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">SEO preview</h2>
            <div className="mt-4 rounded-sm bg-surface p-4">
              <p className="text-sm text-slate-mineral">stoicahomeservices.co.uk › services › wifi-home-networking</p>
              <p className="mt-1 text-[1.05rem] text-primary">Wi-Fi Troubleshooting &amp; Home Networking in Aberdeen</p>
              <p className="mt-1 text-sm text-muted-foreground">Wi-Fi dead zones, dropouts and poor upstairs coverage fixed across Aberdeen.</p>
            </div>
            <div className="mt-4 space-y-4">
              <Field label="Page title"><input className={inputClass} defaultValue={isNew ? "" : "Wi-Fi Troubleshooting & Home Networking in Aberdeen"} /></Field>
              <Field label="Meta description"><textarea rows={2} className={`${inputClass} resize-none`} defaultValue={isNew ? "" : "Assessment first, then a practical wired or wireless solution."} /></Field>
              <Field label="URL slug"><input className={inputClass} defaultValue={isNew ? "" : "wifi-home-networking"} /></Field>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Publishing</h2>
            <div className="mt-4 space-y-4">
              <Field label="Status">
                <select className={inputClass} defaultValue={isNew ? "Draft" : "Published"}><option>Draft</option><option>Published</option><option>Hidden</option></select>
              </Field>
              <Field label="Display order"><input className={inputClass} defaultValue="3" /></Field>
            </div>
            <div className="mt-4">
              <Toggle label="Featured service" defaultOn={!isNew} />
              <Toggle label="Accept enquiries" defaultOn />
              <Toggle label="Display price publicly" />
            </div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Pricing</h2>
            <div className="mt-4 space-y-4">
              <Field label="Pricing model">
                <select className={inputClass}><option>Quote required</option><option>Starting from</option><option>Fixed price</option><option>Hourly</option><option>Price range</option><option>Price on assessment</option></select>
              </Field>
              <Field label="Price"><input className={inputClass} placeholder="£" /></Field>
            </div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Related</h2>
            <p className="eyebrow mt-4">Projects</p>
            <ul className="mt-2 space-y-2 text-sm">
              {projects.slice(0, 3).map((p) => (
                <li key={p.slug} className="flex items-center justify-between gap-2 rounded-sm border border-border px-3 py-2">
                  <span className="truncate">{p.title}</span><span className="text-muted-foreground">×</span>
                </li>
              ))}
            </ul>
            <p className="eyebrow mt-5">Services</p>
            <ul className="mt-2 space-y-2 text-sm">
              {services.slice(0, 2).map((s) => (
                <li key={s.slug} className="flex items-center justify-between gap-2 rounded-sm border border-border px-3 py-2">
                  <span className="truncate">{s.title}</span><span className="text-muted-foreground">×</span>
                </li>
              ))}
            </ul>
          </section>

          <Link to="/admin/services" className="block text-center text-sm underline underline-offset-4">Back to services</Link>
        </aside>
      </div>
    </AdminLayout>
  );
}
