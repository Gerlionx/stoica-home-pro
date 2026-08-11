import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import { fetchSiteSettingsAdminFn, updateSiteSettingsFn } from "@/lib/content";

export const Route = createFileRoute("/admin/pages/contact")({
  loader: async () => {
    const siteSettings = await fetchSiteSettingsAdminFn();
    return { siteSettings };
  },
  head: () => ({
    meta: [
      { title: "Contact page | Stoica Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ContactPageEditor,
});

const defaultExperience = [
  {
    title: "Telecommunications & networking",
    body: "More than ten years in telecoms and networking. Much of the last decade has been spent on Openreach network infrastructure across Scotland and the wider UK — including exchange and central telecoms sites, with fibre work underground and overground.",
  },
  {
    title: "Home connectivity",
    body: "The same discipline applied to houses and small premises: Wi-Fi that actually reaches, Ethernet and data cabling, garden-office links, and tidy routes that don’t fight the building.",
  },
  {
    title: "Interior & outdoor work",
    body: "Painting, plastering and finishing, everyday repairs, assembly and mounting, plus practical garden and outdoor jobs. Useful when a visit needs more than one trade’s worth of tasks.",
  },
];

const defaults = {
  heroTitle: "Speak to the person who does the work.",
  heroIntro:
    "Alin Stoica — telecommunications engineer and owner-operator. Networking done properly, plus the practical home and garden jobs that usually sit on the same list.",
  bodyIntro:
    "Customers get one point of contact from first message to finished job. The networking side comes from a long run of real telecoms work; the rest is careful, ordinary craft around the house and garden — without the hard sell.",
};

function ContactPageEditor() {
  const { siteSettings } = Route.useLoaderData();
  const pages = siteSettings?.pagesJson ?? {};
  const [heroTitle, setHeroTitle] = useState(pages.contact?.heroTitle ?? defaults.heroTitle);
  const [heroIntro, setHeroIntro] = useState(pages.contact?.heroIntro ?? defaults.heroIntro);
  const [bodyIntro, setBodyIntro] = useState(pages.contact?.bodyIntro ?? defaults.bodyIntro);
  const [experience, setExperience] = useState(pages.contact?.experience?.length ? pages.contact.experience : defaultExperience);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await updateSiteSettingsFn({
        data: {
          pagesJson: {
            ...pages,
            contact: {
              heroTitle: heroTitle.trim(),
              heroIntro: heroIntro.trim(),
              bodyIntro: bodyIntro.trim(),
              experience: experience
                .map((e) => ({ title: e.title.trim(), body: e.body.trim() }))
                .filter((e) => e.title && e.body),
            },
          },
        },
      });
      toast.success("Contact page saved.");
    } catch {
      toast.error("Could not save the Contact page.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Contact page"
        subtitle="Headline and experience copy. Phone, email and address are in Business details."
        actions={
          <>
            <a
              href="/contact"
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

      <div className="mt-8 space-y-6">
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
          <Field label="“Who you’re contacting” intro">
            <textarea
              rows={4}
              className={`${inputClass} resize-none`}
              value={bodyIntro}
              onChange={(e) => setBodyIntro(e.target.value)}
            />
          </Field>
          <p className="text-sm text-muted-foreground">
            Phone, WhatsApp, email, hours and map pin are edited in{" "}
            <Link to="/admin/settings" className="underline underline-offset-2">
              Business details
            </Link>
            .
          </p>
        </section>

        <section className="space-y-4 rounded-sm border border-border p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg tracking-[-0.02em]">Experience points</h2>
            <AdminButton
              variant="outline"
              onClick={() => setExperience((list) => [...list, { title: "", body: "" }])}
            >
              Add point
            </AdminButton>
          </div>
          {experience.map((item, i) => (
            <div key={i} className="space-y-3 rounded-sm border border-border p-4">
              <Field label="Title">
                <input
                  className={inputClass}
                  value={item.title}
                  onChange={(e) =>
                    setExperience((list) => list.map((row, k) => (k === i ? { ...row, title: e.target.value } : row)))
                  }
                />
              </Field>
              <Field label="Body">
                <textarea
                  rows={3}
                  className={`${inputClass} resize-none`}
                  value={item.body}
                  onChange={(e) =>
                    setExperience((list) => list.map((row, k) => (k === i ? { ...row, body: e.target.value } : row)))
                  }
                />
              </Field>
              <button
                type="button"
                onClick={() => setExperience((list) => list.filter((_, k) => k !== i))}
                className="text-sm text-muted-foreground underline underline-offset-4"
              >
                Remove
              </button>
            </div>
          ))}
        </section>
      </div>

      <Link to="/admin/pages" className="mt-8 block text-center text-sm underline underline-offset-4">
        Back to pages
      </Link>
    </AdminLayout>
  );
}
