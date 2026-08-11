import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminPageHeader, Field, Toggle, inputClass } from "@/components/admin/AdminLayout";
import { CurrentProjectImages, MediaLibraryPicker } from "@/components/admin/ImagePickers";
import type { Family } from "@/data/mock";
import { setServiceStatusFn, upsertServiceFn } from "@/lib/content";
import type { ServiceAdminDetail } from "@/lib/content.server";

type MediaItem = { id: string; url: string; alt: string | null; originalName?: string };
type ServiceOption = { slug: string; title: string };

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function ServiceEditorForm({
  initial,
  media,
  otherServices,
  usedInProjects,
}: {
  initial: ServiceAdminDetail | null;
  media: MediaItem[];
  otherServices: ServiceOption[];
  usedInProjects: { slug: string; title: string }[];
}) {
  const navigate = useNavigate();
  const isNew = !initial;
  const [mediaLibrary, setMediaLibrary] = useState(media);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [family, setFamily] = useState<Family>(initial?.family ?? "Home");
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? "");
  const [fullDescription, setFullDescription] = useState(initial?.body.problemBody ?? "");
  const [problemBullets, setProblemBullets] = useState(initial?.body.problemBullets.join("\n") ?? "");
  const [imageKey, setImageKey] = useState(initial?.imageKey ?? "");
  const [galleryKeys, setGalleryKeys] = useState<string[]>(initial?.body.galleryKeys ?? []);
  const [faqs, setFaqs] = useState(initial?.faqs ?? []);
  const [status, setStatus] = useState<"Draft" | "Published" | "Hidden">(initial?.status ?? "Draft");
  const [sortOrder, setSortOrder] = useState(initial?.sortOrder ?? 0);
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [priceLabel, setPriceLabel] = useState(initial?.priceLabel ?? "Quote required");
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [relatedServiceSlugs, setRelatedServiceSlugs] = useState<string[]>(initial?.relatedServiceSlugs ?? []);
  const [saving, setSaving] = useState<"draft" | "publish" | null>(null);

  function toggleGallery(url: string) {
    setGalleryKeys((keys) => (keys.includes(url) ? keys.filter((k) => k !== url) : [...keys, url]));
  }

  function toggleRelated(otherSlug: string) {
    setRelatedServiceSlugs((slugs) => (slugs.includes(otherSlug) ? slugs.filter((s) => s !== otherSlug) : [...slugs, otherSlug]));
  }

  async function save(nextStatus: "Draft" | "Published") {
    if (!title.trim() || !slug.trim()) {
      toast.error("Add a service name and URL slug before saving.");
      return;
    }
    if (!imageKey.trim()) {
      toast.error("Choose a cover image before saving.");
      return;
    }
    setSaving(nextStatus === "Draft" ? "draft" : "publish");
    try {
      const bullets = problemBullets.split("\n").map((b) => b.trim()).filter(Boolean);
      const newId = await upsertServiceFn({
        data: {
          id: initial?.id,
          slug: slug.trim(),
          title: title.trim(),
          family,
          shortDescription: shortDescription.trim(),
          imageKey: imageKey.trim(),
          status: nextStatus,
          featured,
          priceLabel: priceLabel.trim() || "Quote required",
          sortOrder,
          seoTitle: seoTitle.trim() || null,
          seoDescription: seoDescription.trim() || null,
          body: {
            heroEyebrow: family,
            heroTitle: title.trim(),
            heroIntro: shortDescription.trim(),
            heroImageKey: imageKey.trim(),
            problemTitle: "The problem",
            problemBody: fullDescription.trim(),
            problemBullets: bullets,
            explainTitle: "What we do",
            explainBody: fullDescription.trim() ? [fullDescription.trim()] : [],
            included: bullets,
            scenarios: initial?.body.scenarios ?? [],
            galleryKeys,
          },
          faqs: faqs.map((f) => ({ question: f.question, answer: f.answer })),
          relatedServiceSlugs,
        },
      });
      setStatus(nextStatus);
      toast.success(nextStatus === "Published" ? "Service published." : "Draft saved.");
      if (isNew) {
        await navigate({ to: "/admin/services/$slug", params: { slug: slug.trim() } });
      }
      void newId;
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : "Could not save this service.");
    } finally {
      setSaving(null);
    }
  }

  async function toggleHidden() {
    if (!initial) return;
    try {
      await setServiceStatusFn({ data: { id: initial.id, status: status === "Hidden" ? "Draft" : "Hidden" } });
      setStatus((s) => (s === "Hidden" ? "Draft" : "Hidden"));
      toast.success(status === "Hidden" ? "Service unhidden." : "Service hidden.");
    } catch {
      toast.error("Could not update visibility.");
    }
  }

  return (
    <>
      <AdminPageHeader
        title={isNew ? "New service" : title || "Untitled service"}
        subtitle={isNew ? "Create a service page." : "Editing a service page."}
        actions={
          <>
            <AdminButton variant="outline" onClick={() => void save("Draft")}>
              {saving === "draft" ? "Saving…" : "Save draft"}
            </AdminButton>
            {!isNew && status === "Published" && (
              <a
                href={`/services/${slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border bg-surface px-4 text-[0.8rem] font-medium hover:bg-surface-2"
              >
                Preview
              </a>
            )}
            <AdminButton onClick={() => void save("Published")}>
              {saving === "publish" ? "Publishing…" : "Publish"}
            </AdminButton>
          </>
        }
      />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="space-y-5 rounded-sm border border-border p-5">
            <Field label="Service name">
              <input
                className={inputClass}
                value={title}
                placeholder="e.g. Wi-Fi & home networking"
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
              />
            </Field>
            <Field label="URL slug" hint="Used in the page address, e.g. /services/wifi-home-networking">
              <input
                className={inputClass}
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
              />
            </Field>
            <Field label="Category">
              <select className={inputClass} value={family} onChange={(e) => setFamily(e.target.value as Family)}>
                <option>Home</option>
                <option>Garden</option>
                <option>Connectivity</option>
              </select>
            </Field>
            <Field label="Short description" hint="Shown on cards and in the menu.">
              <input className={inputClass} value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
            </Field>
            <Field label="Full description">
              <textarea
                rows={6}
                className={`${inputClass} resize-none`}
                value={fullDescription}
                onChange={(e) => setFullDescription(e.target.value)}
              />
            </Field>
            <Field label="Customer problems addressed" hint="One per line — shown as the problem list and what's included.">
              <textarea
                rows={4}
                className={`${inputClass} resize-none`}
                value={problemBullets}
                onChange={(e) => setProblemBullets(e.target.value)}
              />
            </Field>
          </section>

          <section className="space-y-4 rounded-sm border border-border p-5">
            <div>
              <h2 className="font-display text-lg tracking-[-0.02em]">Images</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Starter photos can be removed here. Pick replacements from the searchable library, or upload in{" "}
                <Link to="/admin/media" className="underline underline-offset-2">
                  Media
                </Link>
                .
              </p>
            </div>
            <CurrentProjectImages
              coverKey={imageKey}
              galleryKeys={galleryKeys}
              onSetCover={setImageKey}
              onRemoveFromGallery={(key) => setGalleryKeys((keys) => keys.filter((k) => k !== key))}
              onClearCover={() => {
                const next = galleryKeys.find((k) => k !== imageKey);
                if (next) {
                  setImageKey(next);
                  setGalleryKeys((keys) => keys.filter((k) => k !== next));
                } else {
                  toast.error("Choose a cover from the library before clearing the current one.");
                }
              }}
            />
            <MediaLibraryPicker
              media={mediaLibrary}
              coverKey={imageKey}
              galleryKeys={galleryKeys}
              onPickCover={setImageKey}
              onToggleGallery={toggleGallery}
              onLibraryGrow={(items) => setMediaLibrary((prev) => [...items, ...prev])}
            />
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">FAQ items</h2>
            <div className="mt-4 space-y-3">
              {faqs.map((f, i) => (
                <div key={i} className="rounded-sm border border-border p-3">
                  <input
                    className={inputClass}
                    value={f.question}
                    placeholder="Question"
                    onChange={(e) => setFaqs((list) => list.map((item, k) => (k === i ? { ...item, question: e.target.value } : item)))}
                  />
                  <textarea
                    rows={2}
                    className={`${inputClass} mt-2 resize-none`}
                    placeholder="Answer"
                    value={f.answer}
                    onChange={(e) => setFaqs((list) => list.map((item, k) => (k === i ? { ...item, answer: e.target.value } : item)))}
                  />
                  <button
                    type="button"
                    onClick={() => setFaqs((list) => list.filter((_, k) => k !== i))}
                    className="mt-2 text-sm text-muted-foreground underline underline-offset-4"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <AdminButton variant="outline" onClick={() => setFaqs((list) => [...list, { question: "", answer: "" }])}>
                Add FAQ item
              </AdminButton>
            </div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">SEO preview</h2>
            <div className="mt-4 rounded-sm bg-surface p-4">
              <p className="text-sm text-slate-mineral">stoicahomeservices.co.uk › services › {slug || "…"}</p>
              <p className="mt-1 text-[1.05rem] text-primary">{seoTitle || title || "Service title"}</p>
              <p className="mt-1 text-sm text-muted-foreground">{seoDescription || shortDescription || "Meta description"}</p>
            </div>
            <div className="mt-4 space-y-4">
              <Field label="Page title"><input className={inputClass} value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} /></Field>
              <Field label="Meta description"><textarea rows={2} className={`${inputClass} resize-none`} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} /></Field>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Publishing</h2>
            <div className="mt-4 space-y-4">
              <Field label="Status">
                <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
                  <option>Draft</option>
                  <option>Published</option>
                  <option>Hidden</option>
                </select>
              </Field>
              <Field label="Display order">
                <input
                  type="number"
                  className={inputClass}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                />
              </Field>
            </div>
            <div className="mt-4">
              <Toggle label="Featured service" defaultOn={featured} onChange={setFeatured} />
            </div>
            {!isNew && (
              <button type="button" onClick={() => void toggleHidden()} className="mt-3 text-sm underline underline-offset-4">
                {status === "Hidden" ? "Unhide service" : "Hide from site"}
              </button>
            )}
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Pricing</h2>
            <div className="mt-4">
              <Field label="Price label" hint="e.g. Quote required, Starting from £45, Price on assessment">
                <input className={inputClass} value={priceLabel} onChange={(e) => setPriceLabel(e.target.value)} />
              </Field>
            </div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Related</h2>
            <p className="eyebrow mt-4">Used in projects</p>
            <ul className="mt-2 space-y-2 text-sm">
              {usedInProjects.length === 0 && <li className="text-muted-foreground">Not linked to any project yet.</li>}
              {usedInProjects.map((p) => (
                <li key={p.slug} className="truncate rounded-sm border border-border px-3 py-2">{p.title}</li>
              ))}
            </ul>
            <p className="eyebrow mt-5">Related services</p>
            <ul className="mt-2 space-y-2 text-sm">
              {otherServices.map((s) => (
                <li key={s.slug} className="flex items-center justify-between gap-2 rounded-sm border border-border px-3 py-2">
                  <span className="truncate">{s.title}</span>
                  <button type="button" onClick={() => toggleRelated(s.slug)} className="text-muted-foreground">
                    {relatedServiceSlugs.includes(s.slug) ? "✓" : "+"}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}
