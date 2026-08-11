import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import { fetchAllServicesAdminFn, fetchSiteSettingsAdminFn, updateSiteSettingsFn } from "@/lib/content";

export const Route = createFileRoute("/admin/seo")({
  loader: async () => {
    const [siteSettings, services] = await Promise.all([fetchSiteSettingsAdminFn(), fetchAllServicesAdminFn()]);
    return { siteSettings, services };
  },
  head: () => ({
    meta: [
      { title: "SEO | Stoica Admin" },
      { name: "description", content: "Manage homepage search appearance." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "SEO | Stoica Admin" },
      { property: "og:description", content: "Manage homepage search appearance." },
    ],
  }),
  component: AdminSeo,
});

function AdminSeo() {
  const { siteSettings, services } = Route.useLoaderData();
  const [title, setTitle] = useState(
    siteSettings?.homepageSeoTitle ?? "Stoica Home Services — Home, Garden & Connectivity in Aberdeen",
  );
  const [description, setDescription] = useState(
    siteSettings?.homepageSeoDescription ??
      "Home repairs, painting, assembly and garden jobs plus Wi-Fi, Ethernet and home networking across Aberdeen.",
  );
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await updateSiteSettingsFn({ data: { homepageSeoTitle: title, homepageSeoDescription: description } });
      toast.success("SEO settings saved.");
    } catch {
      toast.error("Could not save SEO settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout>
      <AdminPageHeader title="SEO" subtitle="How pages appear in search results." actions={<AdminButton onClick={() => void save()}>{saving ? "Saving…" : "Save changes"}</AdminButton>} />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Homepage search preview</h2>
            <div className="mt-4 rounded-sm bg-surface p-4">
              <p className="text-sm text-slate-mineral">stoicahomeservices.co.uk</p>
              <p className="mt-1 text-[1.05rem] text-primary">{title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </div>
            <div className="mt-4 space-y-4">
              <Field label="Page title" hint="Aim for under 60 characters."><input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
              <Field label="Meta description" hint="Aim for under 160 characters."><textarea rows={2} className={`${inputClass} resize-none`} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
            </div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Service pages</h2>
            <ul className="mt-4 divide-y divide-border">
              {services.map((s) => (
                <li key={s.slug} className="flex min-h-[52px] items-center justify-between gap-4 py-3 text-sm">
                  <span className="truncate">{s.title}</span>
                  {s.short ? (
                    <span className="flex shrink-0 items-center gap-2 text-primary"><CheckCircle2 className="size-4" /> Complete</span>
                  ) : (
                    <span className="flex shrink-0 items-center gap-2 text-copper"><AlertCircle className="size-4" /> Description missing</span>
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
        </aside>
      </div>
    </AdminLayout>
  );
}
