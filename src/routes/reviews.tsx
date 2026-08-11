import { createFileRoute, useLoaderData } from "@tanstack/react-router";
import { useState } from "react";
import { Star } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ButtonLink, PageHero, Section, SectionHead } from "@/components/site/blocks";
import { cn } from "@/lib/utils";
import { submitPublicReviewFn } from "@/lib/content";

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Customer Reviews — Stoica Home Services, Aberdeen" },
      {
        name: "description",
        content:
          "Read real customer reviews for Stoica Home Services in Aberdeen, and leave your own feedback after a job.",
      },
      { property: "og:title", content: "Customer Reviews | Stoica Home Services" },
      {
        property: "og:description",
        content: "Real feedback from home, garden and connectivity jobs around Aberdeen.",
      },
    ],
  }),
  component: ReviewsPage,
});

const fieldClass =
  "min-h-[48px] w-full rounded-sm border border-border bg-background px-4 py-3 text-[1rem] outline-none transition-colors focus:border-primary";

function ReviewsPage() {
  const { reviews, services } = useLoaderData({ from: "__root__" });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    authorName: "",
    area: "Aberdeen",
    rating: 5,
    body: "",
    serviceLabel: "",
    website: "",
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (form.authorName.trim().length < 2) {
      setError("Please add your name.");
      return;
    }
    if (form.body.trim().length < 20) {
      setError("Please write a little more about your experience (at least a couple of sentences).");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await submitPublicReviewFn({
        data: {
          authorName: form.authorName.trim(),
          area: form.area.trim() || "Aberdeen",
          rating: form.rating,
          body: form.body.trim(),
          serviceLabel: form.serviceLabel.trim() || null,
          website: form.website,
        },
      });
      setSent(true);
    } catch {
      setError("Something went wrong sending your review. Please try again, or call Alin directly.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Reviews"
        title="What customers say."
        intro="Real feedback from jobs around Aberdeen. If Alin has done work for you, you are welcome to leave a review here — it is checked before it appears on the site."
        crumbs={[{ label: "Reviews" }]}
      />

      <Section>
        <SectionHead
          eyebrow="Published reviews"
          title="From people around Aberdeen."
          intro={
            reviews.length
              ? undefined
              : "Published reviews will appear here. You can still leave the first one below."
          }
        />
        {reviews.length > 0 ? (
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r) => (
              <figure key={r.id} className="flex flex-col border-t border-border pt-6">
                <div className="flex gap-0.5 text-copper" aria-label={`${r.rating} out of 5`}>
                  {Array.from({ length: r.rating }).map((_, k) => (
                    <Star key={k} className="size-3.5 fill-current" />
                  ))}
                </div>
                {r.serviceLabel && <p className="eyebrow mt-4">{r.serviceLabel}</p>}
                <blockquote className="mt-3 flex-1 text-[1.02rem] leading-relaxed">{r.body}</blockquote>
                <figcaption className="mt-6 text-sm">
                  <span className="font-medium">{r.authorName}</span>
                  <span className="text-muted-foreground"> · {r.area}</span>
                  <p className="eyebrow mt-2">
                    {r.sourceUrl ? (
                      <a
                        href={r.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4"
                      >
                        {r.source}
                      </a>
                    ) : (
                      r.source
                    )}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : null}
      </Section>

      <Section tone="surface" className="scroll-mt-24 pb-8">
        <div id="leave-a-review" className="grid scroll-mt-28 gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <p className="eyebrow">Leave a review</p>
            <h2 className="display-lg mt-5 max-w-[14ch]">Share your experience.</h2>
            <p className="mt-5 max-w-[42ch] text-[1.05rem] leading-relaxed text-muted-foreground">
              Reviews help neighbours decide who to call. Your name and comments are moderated before they go live, so spam does not appear on the site.
            </p>
          </div>

          {sent ? (
            <div className="rounded-sm border border-border bg-background p-8 sm:p-10">
              <p className="eyebrow">Thank you</p>
              <h3 className="display-md mt-4">Your review is with Alin.</h3>
              <p className="mt-4 max-w-[42ch] text-[1.02rem] leading-relaxed text-muted-foreground">
                It will appear on the website once it has been checked. If you need another job sorted in the meantime, a quote request is the quickest next step.
              </p>
              <div className="mt-8">
                <ButtonLink to="/quote">Request a quote</ButtonLink>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="relative space-y-5 rounded-sm border border-border bg-background p-5 sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-sm font-medium">Your name</span>
                  <input
                    className={fieldClass}
                    autoComplete="name"
                    value={form.authorName}
                    onChange={(e) => setForm((f) => ({ ...f, authorName: e.target.value }))}
                    required
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-sm font-medium">Area</span>
                  <input
                    className={fieldClass}
                    autoComplete="address-level2"
                    value={form.area}
                    onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
                    placeholder="Aberdeen"
                  />
                </label>
              </div>

              <fieldset className="space-y-3">
                <legend className="text-sm font-medium">Rating</legend>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={form.rating === n}
                      aria-label={`${n} out of 5`}
                      onClick={() => setForm((f) => ({ ...f, rating: n }))}
                      className={cn(
                        "inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-sm border transition-colors",
                        form.rating >= n
                          ? "border-copper bg-copper-soft text-copper"
                          : "border-border text-muted-foreground hover:border-foreground/30",
                      )}
                    >
                      <Star className={cn("size-5", form.rating >= n && "fill-current")} />
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="block space-y-2">
                <span className="text-sm font-medium">Related service (optional)</span>
                <select
                  className={fieldClass}
                  value={form.serviceLabel}
                  onChange={(e) => setForm((f) => ({ ...f, serviceLabel: e.target.value }))}
                >
                  <option value="">Any / general</option>
                  {services.map((s) => (
                    <option key={s.slug} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium">Your review</span>
                <textarea
                  className={`${fieldClass} min-h-[140px] resize-y`}
                  rows={5}
                  value={form.body}
                  onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                  placeholder="What was the job, and how did it go?"
                  required
                />
              </label>

              {/* Honeypot — visually hidden from people, filled by some bots */}
              <label className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                Website
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                />
              </label>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[52px] w-full items-center justify-center rounded-sm bg-primary px-6 text-[0.8rem] font-medium tracking-[0.12em] text-primary-foreground uppercase transition-colors hover:bg-stone-deep disabled:opacity-60 sm:w-auto mb-[max(0.5rem,env(safe-area-inset-bottom,0px))]"
              >
                {submitting ? "Sending…" : "Submit review"}
              </button>
              <p className="text-xs leading-relaxed text-muted-foreground">
                By submitting, you confirm this is your genuine experience with Stoica Home Services.
              </p>
            </form>
          )}
        </div>
      </Section>
    </SiteLayout>
  );
}
