import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, Toggle, inputClass } from "@/components/admin/AdminLayout";
import {
  fetchAllAreasFn,
  fetchSiteSettingsAdminFn,
  setAreaActiveFn,
  updateSiteSettingsFn,
  upsertAreaFn,
} from "@/lib/content";

export const Route = createFileRoute("/admin/pages/areas")({
  loader: async () => {
    const [areas, siteSettings] = await Promise.all([fetchAllAreasFn(), fetchSiteSettingsAdminFn()]);
    return { areas, siteSettings };
  },
  head: () => ({
    meta: [
      { title: "Areas page | Stoica Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AreasPageEditor,
});

const emptyForm = { name: "", priority: "Secondary" as const, description: "" };
const defaults = {
  heroTitle: "Aberdeen, and the places around it.",
  heroIntro:
    "Stoica Home Services is based in Aberdeen and regularly works across the city and nearby towns. Open an area below to see an approximate coverage outline, or check your postcode to see whether services are available where you are.",
};

function AreasPageEditor() {
  const { areas, siteSettings } = Route.useLoaderData();
  const router = useRouter();
  const pages = siteSettings?.pagesJson ?? {};
  const [heroTitle, setHeroTitle] = useState(pages.areas?.heroTitle ?? defaults.heroTitle);
  const [heroIntro, setHeroIntro] = useState(pages.areas?.heroIntro ?? defaults.heroIntro);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [savingPage, setSavingPage] = useState(false);
  const [savingArea, setSavingArea] = useState(false);

  async function savePageCopy() {
    setSavingPage(true);
    try {
      await updateSiteSettingsFn({
        data: {
          pagesJson: {
            ...pages,
            areas: { heroTitle: heroTitle.trim(), heroIntro: heroIntro.trim() },
          },
        },
      });
      toast.success("Areas page headline saved.");
    } catch {
      toast.error("Could not save Areas page copy.");
    } finally {
      setSavingPage(false);
    }
  }

  async function toggleActive(id: string, active: boolean) {
    try {
      await setAreaActiveFn({ data: { id, active: !active } });
      toast.success(active ? "Area deactivated." : "Area activated.");
      await router.invalidate();
    } catch {
      toast.error("Could not update this area.");
    }
  }

  async function addArea() {
    if (!form.name.trim()) {
      toast.error("Add an area name.");
      return;
    }
    setSavingArea(true);
    try {
      await upsertAreaFn({
        data: {
          name: form.name.trim(),
          priority: form.priority,
          active: true,
          description: form.description.trim(),
          sortOrder: areas.length,
        },
      });
      toast.success("Area added.");
      setForm(emptyForm);
      setAdding(false);
      await router.invalidate();
    } catch {
      toast.error("Could not save this area.");
    } finally {
      setSavingArea(false);
    }
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Areas page"
        subtitle="Coverage page headline and the list of towns shown publicly."
        actions={
          <a
            href="/areas"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[40px] items-center rounded-sm border border-border bg-surface px-4 text-[0.8rem] font-medium hover:bg-surface-2"
          >
            Preview
          </a>
        }
      />

      <section className="mt-8 space-y-5 rounded-sm border border-border p-5">
        <h2 className="font-display text-lg tracking-[-0.02em]">Page headline</h2>
        <Field label="Title">
          <input className={inputClass} value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} />
        </Field>
        <Field label="Supporting intro">
          <textarea
            rows={3}
            className={`${inputClass} resize-none`}
            value={heroIntro}
            onChange={(e) => setHeroIntro(e.target.value)}
          />
        </Field>
        <AdminButton onClick={() => void savePageCopy()}>{savingPage ? "Saving…" : "Save headline"}</AdminButton>
      </section>

      <section className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg tracking-[-0.02em]">Service areas</h2>
          <AdminButton onClick={() => setAdding((v) => !v)}>{adding ? "Cancel" : "Add area"}</AdminButton>
        </div>

        {adding && (
          <div className="mt-4 space-y-4 rounded-sm border border-border p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Area name">
                <input
                  className={inputClass}
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </Field>
              <Field label="Priority">
                <select
                  className={inputClass}
                  value={form.priority}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, priority: e.target.value as typeof f.priority }))
                  }
                >
                  <option>Primary</option>
                  <option>Secondary</option>
                  <option>On request</option>
                </select>
              </Field>
            </div>
            <Field label="Note">
              <input
                className={inputClass}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </Field>
            <AdminButton onClick={() => void addArea()}>{savingArea ? "Saving…" : "Save area"}</AdminButton>
          </div>
        )}

        {areas.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">No service areas yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border rounded-sm border border-border">
            {areas.map((a) => (
              <li key={a.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_8rem_12rem] sm:items-center">
                <div className="min-w-0">
                  <p className="font-medium">{a.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{a.description}</p>
                </div>
                <span className="text-sm text-muted-foreground">{a.priority}</span>
                <Toggle label="Active" defaultOn={a.active} onChange={() => void toggleActive(a.id, a.active)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link to="/admin/pages" className="mt-8 block text-center text-sm underline underline-offset-4">
        Back to pages
      </Link>
    </AdminLayout>
  );
}
