import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import { OwnerPortrait } from "@/components/site/OwnerPortrait";
import { img } from "@/data/mock";
import { fetchSiteSettingsAdminFn, updateSiteSettingsFn } from "@/lib/content";

export const Route = createFileRoute("/admin/pages/about")({
  loader: async () => {
    const siteSettings = await fetchSiteSettingsAdminFn();
    return { siteSettings };
  },
  head: () => ({
    meta: [
      { title: "About page | Stoica Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AboutPageEditor,
});

const defaults = {
  heroTitle: "One person, responsible for the work.",
  heroIntro:
    "Stoica Home Services is owner-operated by Alin Stoica in Aberdeen. He quotes the job, does the job and answers the phone afterwards.",
  aboutIntro: "",
};

function AboutPageEditor() {
  const { siteSettings } = Route.useLoaderData();
  const pages = siteSettings?.pagesJson ?? {};
  const [heroTitle, setHeroTitle] = useState(pages.about?.heroTitle ?? defaults.heroTitle);
  const [heroIntro, setHeroIntro] = useState(pages.about?.heroIntro ?? defaults.heroIntro);
  const [aboutIntro, setAboutIntro] = useState(siteSettings?.aboutIntro ?? "");
  const [saving, setSaving] = useState(false);
  const ownerPhoto = siteSettings?.ownerPhotoUrl || img.alinPortrait;

  async function save() {
    setSaving(true);
    try {
      await updateSiteSettingsFn({
        data: {
          aboutIntro: aboutIntro.trim() || null,
          pagesJson: {
            ...pages,
            about: {
              heroTitle: heroTitle.trim(),
              heroIntro: heroIntro.trim(),
            },
          },
        },
      });
      toast.success("About page saved.");
    } catch {
      toast.error("Could not save the About page.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title="About page"
        subtitle="Headline and Meet Alin copy on the public About page."
        actions={
          <>
            <a
              href="/about"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[40px] items-center rounded-sm border border-border bg-surface px-4 text-[0.8rem] font-medium hover:bg-surface-2"
            >
              Preview
            </a>
            <AdminButton onClick={() => void save()}>{saving ? "Saving…" : "Save changes"}</AdminButton>
          </>
        }
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="space-y-5 rounded-sm border border-border p-5">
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
        </section>

        <section className="space-y-5 rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Meet Alin</h2>
          <p className="text-sm text-muted-foreground">
            Portrait is set in{" "}
            <Link to="/admin/media" className="underline underline-offset-2">
              Media
            </Link>
            . Leave the bio blank to use the default three-paragraph copy on the site.
          </p>
          <div className="flex justify-center py-2 lg:justify-start">
            <OwnerPortrait src={ownerPhoto} size="md" />
          </div>
          <Field label="Bio (optional override)">
            <textarea
              rows={10}
              className={`${inputClass} resize-y`}
              value={aboutIntro}
              onChange={(e) => setAboutIntro(e.target.value)}
              placeholder="Leave blank for the default About bio."
            />
          </Field>
        </section>
      </div>

      <Link to="/admin/pages" className="mt-8 block text-center text-sm underline underline-offset-4">
        Back to pages
      </Link>
    </AdminLayout>
  );
}
