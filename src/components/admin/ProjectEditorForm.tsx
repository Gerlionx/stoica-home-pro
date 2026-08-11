import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminPageHeader, Field, Toggle, inputClass } from "@/components/admin/AdminLayout";
import { CurrentProjectImages, MediaLibraryPicker } from "@/components/admin/ImagePickers";
import type { Family } from "@/data/mock";
import { upsertProjectFn } from "@/lib/content";
import type { ProjectAdminDetail } from "@/lib/content.server";

type MediaItem = { id: string; url: string; alt: string | null; originalName?: string };
type ServiceOption = { slug: string; title: string };

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function ProjectEditorForm({ initial, media: mediaProp, services }: { initial: ProjectAdminDetail | null; media: MediaItem[]; services: ServiceOption[] }) {
  const navigate = useNavigate();
  const isNew = !initial;
  const [media, setMedia] = useState(mediaProp);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [family, setFamily] = useState<Family>(initial?.family ?? "Home");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [projectDateLabel, setProjectDateLabel] = useState(initial?.projectDateLabel ?? "");
  const [outcome, setOutcome] = useState(initial?.outcome ?? "");
  const [problem, setProblem] = useState(initial?.problem ?? "");
  const [whatWeDid, setWhatWeDid] = useState(initial?.whatWeDid.join("\n") ?? "");
  const [result, setResult] = useState(initial?.result ?? "");
  const [coverImageKey, setCoverImageKey] = useState(initial?.coverImageKey ?? "");
  const [galleryKeys, setGalleryKeys] = useState<string[]>(initial?.galleryKeys ?? []);
  const [testimonialBody, setTestimonialBody] = useState(initial?.testimonialBody ?? "");
  const [testimonialName, setTestimonialName] = useState(initial?.testimonialName ?? "");
  const [status, setStatus] = useState<"Draft" | "Published">(initial?.status ?? "Draft");
  const [ratio, setRatio] = useState<"tall" | "wide">(initial?.ratio ?? "wide");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [serviceSlugs, setServiceSlugs] = useState<string[]>(initial?.serviceSlugs ?? []);
  const [saving, setSaving] = useState<"draft" | "publish" | null>(null);

  function toggleGallery(url: string) {
    setGalleryKeys((keys) => (keys.includes(url) ? keys.filter((k) => k !== url) : [...keys, url]));
  }

  function toggleService(slugValue: string) {
    setServiceSlugs((slugs) => (slugs.includes(slugValue) ? slugs.filter((s) => s !== slugValue) : [...slugs, slugValue]));
  }

  async function save(nextStatus: "Draft" | "Published") {
    if (!title.trim() || !slug.trim()) {
      toast.error("Add a title and URL slug before saving.");
      return;
    }
    if (!coverImageKey.trim()) {
      toast.error("Choose a cover image before saving.");
      return;
    }
    setSaving(nextStatus === "Draft" ? "draft" : "publish");
    try {
      await upsertProjectFn({
        data: {
          id: initial?.id,
          slug: slug.trim(),
          title: title.trim(),
          family,
          location: location.trim(),
          outcome: outcome.trim(),
          coverImageKey: coverImageKey.trim(),
          galleryKeys,
          projectDateLabel: projectDateLabel.trim(),
          status: nextStatus,
          featured,
          ratio,
          summary: outcome.trim(),
          problem: problem.trim(),
          result: result.trim(),
          whatWeDid: whatWeDid.split("\n").map((s) => s.trim()).filter(Boolean),
          testimonialBody: testimonialBody.trim() || null,
          testimonialName: testimonialName.trim() || null,
          seoTitle: seoTitle.trim() || null,
          seoDescription: seoDescription.trim() || null,
          serviceSlugs,
        },
      });
      setStatus(nextStatus);
      toast.success(nextStatus === "Published" ? "Project published." : "Draft saved.");
      if (isNew) {
        await navigate({ to: "/admin/projects/$slug", params: { slug: slug.trim() } });
      }
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : "Could not save this project.");
    } finally {
      setSaving(null);
    }
  }

  return (
    <>
      <AdminPageHeader
        title={isNew ? "New project" : title || "Untitled project"}
        subtitle={isNew ? "Add a completed job as a case study." : "Editing a case study."}
        actions={
          <>
            <AdminButton variant="outline" onClick={() => void save("Draft")}>
              {saving === "draft" ? "Saving…" : "Save draft"}
            </AdminButton>
            {!isNew && status === "Published" && (
              <a
                href={`/projects/${slug}`}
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
            <Field label="Title">
              <input
                className={inputClass}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
              />
            </Field>
            <Field label="URL slug">
              <input
                className={inputClass}
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Location"><input className={inputClass} value={location} onChange={(e) => setLocation(e.target.value)} /></Field>
              <Field label="Project date"><input className={inputClass} value={projectDateLabel} onChange={(e) => setProjectDateLabel(e.target.value)} placeholder="e.g. June 2026" /></Field>
            </div>
            <Field label="Category">
              <select className={inputClass} value={family} onChange={(e) => setFamily(e.target.value as Family)}>
                <option>Home</option><option>Garden</option><option>Connectivity</option>
              </select>
            </Field>
            <Field label="Summary / outcome"><textarea rows={3} className={`${inputClass} resize-none`} value={outcome} onChange={(e) => setOutcome(e.target.value)} /></Field>
            <Field label="The problem"><textarea rows={4} className={`${inputClass} resize-none`} value={problem} onChange={(e) => setProblem(e.target.value)} /></Field>
            <Field label="What we did" hint="One point per line."><textarea rows={4} className={`${inputClass} resize-none`} value={whatWeDid} onChange={(e) => setWhatWeDid(e.target.value)} /></Field>
            <Field label="The result"><textarea rows={3} className={`${inputClass} resize-none`} value={result} onChange={(e) => setResult(e.target.value)} /></Field>
          </section>

          <section className="space-y-4 rounded-sm border border-border p-5">
            <div>
              <h2 className="font-display text-lg tracking-[-0.02em]">Photos</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Replace starter photos or pick from the searchable library. Full uploads also live in{" "}
                <Link to="/admin/media" className="underline underline-offset-2">
                  Media
                </Link>
                .
              </p>
            </div>
            <CurrentProjectImages
              coverKey={coverImageKey}
              galleryKeys={galleryKeys}
              onSetCover={setCoverImageKey}
              onRemoveFromGallery={(key) => setGalleryKeys((keys) => keys.filter((k) => k !== key))}
              onClearCover={() => {
                const next = galleryKeys.find((k) => k !== coverImageKey);
                if (next) {
                  setCoverImageKey(next);
                  setGalleryKeys((keys) => keys.filter((k) => k !== next));
                } else {
                  toast.error("Choose a cover from the library before clearing the current one.");
                }
              }}
            />
            <MediaLibraryPicker
              media={media}
              coverKey={coverImageKey}
              galleryKeys={galleryKeys}
              onPickCover={setCoverImageKey}
              onToggleGallery={toggleGallery}
              onLibraryGrow={(items) => setMedia((prev) => [...items, ...prev])}
            />
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Testimonial</h2>
            <div className="mt-4 space-y-4">
              <Field label="Quote"><textarea rows={3} className={`${inputClass} resize-none`} value={testimonialBody} onChange={(e) => setTestimonialBody(e.target.value)} placeholder="Customer quote" /></Field>
              <Field label="Attribution"><input className={inputClass} value={testimonialName} onChange={(e) => setTestimonialName(e.target.value)} placeholder="Customer name, area" /></Field>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Publishing</h2>
            <Field label="Status">
              <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
                <option>Draft</option><option>Published</option>
              </select>
            </Field>
            <Field label="Image ratio">
              <select className={`${inputClass} mt-4`} value={ratio} onChange={(e) => setRatio(e.target.value as typeof ratio)}>
                <option value="wide">Wide</option>
                <option value="tall">Tall</option>
              </select>
            </Field>
            <div className="mt-4"><Toggle label="Featured on homepage" defaultOn={featured} onChange={setFeatured} /></div>
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Services involved</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {services.map((s) => (
                <li key={s.slug} className="flex items-center justify-between rounded-sm border border-border px-3 py-2">
                  <span className="truncate">{s.title}</span>
                  <button type="button" onClick={() => toggleService(s.slug)} className="text-muted-foreground">
                    {serviceSlugs.includes(s.slug) ? "✓" : "+"}
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">SEO</h2>
            <div className="mt-4 space-y-4">
              <Field label="Page title"><input className={inputClass} value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} /></Field>
              <Field label="Meta description"><textarea rows={2} className={`${inputClass} resize-none`} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} /></Field>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
