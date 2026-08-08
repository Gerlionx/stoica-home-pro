import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import { services } from "@/data/mock";

export const Route = createFileRoute("/admin/seo")({
  head: () => ({
    meta: [
      { title: "SEO | Stoica Admin" },
      { name: "description", content: "Simple SEO overview." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "SEO | Stoica Admin" },
      { property: "og:description", content: "Simple SEO overview." },
    ],
  }),
  component: AdminSeo,
});

function AdminSeo() {
  return (
    <AdminLayout>
      <AdminPageHeader title="SEO" subtitle="How pages appear in search results." actions={<AdminButton>Save changes</AdminButton>} />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Homepage search preview</h2>
            <div className="mt-4 rounded-sm bg-surface p-4">
              <p className="text-sm text-slate-mineral">stoicahomeservices.co.uk</p>
              <p className="mt-1 text-[1.05rem] text-primary">Stoica Home Services — Home, Garden &amp; Connectivity in Aberdeen</p>
              <p className="mt-1 text-sm text-muted-foreground">Home repairs, painting, assembly and garden jobs plus Wi-Fi, Ethernet and home networking across Aberdeen.</p>
            </div>
            <div className="mt-4 space-y-4">
              <Field label="Page title" hint="Aim for under 60 characters."><input className={inputClass} defaultValue="Stoica Home Services — Home, Garden & Connectivity in Aberdeen" /></Field>
              <Field label="Meta description" hint="Aim for under 160 characters."><textarea rows={2} className={`${inputClass} resize-none`} defaultValue="Home repairs, painting, assembly and garden jobs plus Wi-Fi, Ethernet and home networking across Aberdeen." /></Field>
            </div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Service pages</h2>
            <ul className="mt-4 divide-y divide-border">
              {services.map((s, i) => (
                <li key={s.slug} className="flex min-h-[52px] items-center justify-between gap-4 py-3 text-sm">
                  <span className="truncate">{s.title}</span>
                  {i === 2 ? (
                    <span className="flex shrink-0 items-center gap-2 text-copper"><AlertCircle className="size-4" /> Description missing</span>
                  ) : (
                    <span className="flex shrink-0 items-center gap-2 text-primary"><CheckCircle2 className="size-4" /> Complete</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Local business</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Business name</dt><dd>Stoica Home Services</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Area served</dt><dd>Aberdeen</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Category</dt><dd>Home services</dd></div>
            </dl>
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Google Business Profile</h2>
            <p className="mt-2 text-sm text-muted-foreground">Integration will be added during production development.</p>
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Search Console</h2>
            <p className="mt-2 text-sm text-muted-foreground">Integration will be added during production development.</p>
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Projects</h2>
            <p className="mt-2 text-sm text-muted-foreground">5 of 6 project pages have a description. One draft still needs one.</p>
          </section>
        </aside>
      </div>
    </AdminLayout>
  );
}
