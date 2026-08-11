import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import {
  deleteSiteFaqFn,
  fetchSiteFaqsAdminFn,
  fetchSiteSettingsAdminFn,
  replaceSiteFaqsFn,
  updateSiteSettingsFn,
  upsertSiteFaqFn,
} from "@/lib/content";

export const Route = createFileRoute("/admin/pages/faq")({
  loader: async () => {
    const [faqs, siteSettings] = await Promise.all([fetchSiteFaqsAdminFn(), fetchSiteSettingsAdminFn()]);
    return { faqs, siteSettings };
  },
  head: () => ({
    meta: [
      { title: "FAQ page | Stoica Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FaqPageEditor,
});

type DraftFaq = { id?: string; question: string; answer: string };

const defaults = {
  heroTitle: "Questions, answered plainly.",
  heroIntro:
    "Coverage, materials, networking, quoting and how the business works — the things people usually ask before getting in touch.",
};

function FaqPageEditor() {
  const { faqs: initialFaqs, siteSettings } = Route.useLoaderData();
  const router = useRouter();
  const pages = siteSettings?.pagesJson ?? {};
  const [heroTitle, setHeroTitle] = useState(pages.faq?.heroTitle ?? defaults.heroTitle);
  const [heroIntro, setHeroIntro] = useState(pages.faq?.heroIntro ?? defaults.heroIntro);
  const [faqs, setFaqs] = useState<DraftFaq[]>(
    initialFaqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer })),
  );
  const [savingPage, setSavingPage] = useState(false);
  const [savingFaqs, setSavingFaqs] = useState(false);

  async function savePageCopy() {
    setSavingPage(true);
    try {
      await updateSiteSettingsFn({
        data: {
          pagesJson: {
            ...pages,
            faq: { heroTitle: heroTitle.trim(), heroIntro: heroIntro.trim() },
          },
        },
      });
      toast.success("FAQ page headline saved.");
    } catch {
      toast.error("Could not save FAQ page copy.");
    } finally {
      setSavingPage(false);
    }
  }

  async function saveFaqs() {
    const cleaned = faqs
      .map((f) => ({ id: f.id, question: f.question.trim(), answer: f.answer.trim() }))
      .filter((f) => f.question && f.answer);
    if (!cleaned.length) {
      toast.error("Add at least one question and answer.");
      return;
    }
    setSavingFaqs(true);
    try {
      await replaceSiteFaqsFn({
        data: cleaned.map(({ question, answer }) => ({ question, answer })),
      });
      toast.success("FAQ list saved.");
      await router.invalidate();
    } catch {
      toast.error("Could not save FAQs.");
    } finally {
      setSavingFaqs(false);
    }
  }

  async function saveOne(index: number) {
    const item = faqs[index];
    if (!item || !item.question.trim() || !item.answer.trim()) {
      toast.error("Question and answer are required.");
      return;
    }
    try {
      const row = await upsertSiteFaqFn({
        data: {
          id: item.id,
          question: item.question.trim(),
          answer: item.answer.trim(),
        },
      });
      if (row?.id) {
        setFaqs((list) => list.map((f, i) => (i === index ? { ...f, id: row.id } : f)));
      }
      toast.success("Question saved.");
      await router.invalidate();
    } catch {
      toast.error("Could not save this question.");
    }
  }

  async function removeOne(index: number) {
    const item = faqs[index];
    if (!item) return;
    if (item.id) {
      try {
        await deleteSiteFaqFn({ data: item.id });
      } catch {
        toast.error("Could not delete this question.");
        return;
      }
    }
    setFaqs((list) => list.filter((_, i) => i !== index));
    toast.success("Question removed.");
    await router.invalidate();
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title="FAQ page"
        subtitle="Edit the page headline and manage every question shown on /faq."
        actions={
          <a
            href="/faq"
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

      <section className="mt-6 space-y-4 rounded-sm border border-border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg tracking-[-0.02em]">Questions</h2>
            <p className="mt-1 text-sm text-muted-foreground">{faqs.length} question{faqs.length === 1 ? "" : "s"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <AdminButton variant="outline" onClick={() => setFaqs((list) => [...list, { question: "", answer: "" }])}>
              Add question
            </AdminButton>
            <AdminButton onClick={() => void saveFaqs()}>{savingFaqs ? "Saving…" : "Save all FAQs"}</AdminButton>
          </div>
        </div>

        {faqs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No questions yet. Add one to get started.</p>
        ) : (
          <ul className="space-y-4">
            {faqs.map((f, i) => (
              <li key={f.id ?? `new-${i}`} className="space-y-3 rounded-sm border border-border p-4">
                <Field label={`Question ${i + 1}`}>
                  <input
                    className={inputClass}
                    value={f.question}
                    onChange={(e) =>
                      setFaqs((list) => list.map((row, k) => (k === i ? { ...row, question: e.target.value } : row)))
                    }
                  />
                </Field>
                <Field label="Answer">
                  <textarea
                    rows={4}
                    className={`${inputClass} resize-none`}
                    value={f.answer}
                    onChange={(e) =>
                      setFaqs((list) => list.map((row, k) => (k === i ? { ...row, answer: e.target.value } : row)))
                    }
                  />
                </Field>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void saveOne(i)}
                    className="text-sm underline underline-offset-4"
                  >
                    Save this one
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeOne(i)}
                    className="text-sm text-destructive underline underline-offset-4"
                  >
                    Remove
                  </button>
                </div>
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
