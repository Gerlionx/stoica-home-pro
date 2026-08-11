import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, StatusPill, inputClass } from "@/components/admin/AdminLayout";
import { fetchAllReviewsFn, setReviewFeaturedFn, setReviewStatusFn, upsertReviewFn } from "@/lib/content";

export const Route = createFileRoute("/admin/reviews")({
  loader: async () => {
    const reviews = await fetchAllReviewsFn();
    return { reviews };
  },
  head: () => ({
    meta: [
      { title: "Reviews | Stoica Admin" },
      { name: "description", content: "Manage customer reviews." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Reviews | Stoica Admin" },
      { property: "og:description", content: "Manage customer reviews." },
    ],
  }),
  component: AdminReviews,
});

type Review = Awaited<ReturnType<typeof fetchAllReviewsFn>>[number];

const emptyForm = {
  id: undefined as string | undefined,
  authorName: "",
  area: "",
  source: "",
  sourceUrl: "",
  rating: 5,
  body: "",
  serviceLabel: "",
};

function statusRank(status: Review["status"]) {
  if (status === "Draft") return 0;
  if (status === "Published") return 1;
  return 2;
}

function AdminReviews() {
  const { reviews } = Route.useLoaderData();
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const sorted = useMemo(
    () =>
      [...reviews].sort((a, b) => {
        const byStatus = statusRank(a.status) - statusRank(b.status);
        if (byStatus !== 0) return byStatus;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }),
    [reviews],
  );
  const pending = sorted.filter((r) => r.status === "Draft").length;
  const editing = Boolean(form.id);

  async function refresh() {
    await router.invalidate();
  }

  function closeForm() {
    setForm(emptyForm);
    setAdding(false);
  }

  function startCreate() {
    setForm(emptyForm);
    setAdding(true);
  }

  function startEdit(r: Review) {
    setForm({
      id: r.id,
      authorName: r.authorName,
      area: r.area,
      source: r.source,
      sourceUrl: r.sourceUrl ?? "",
      rating: r.rating,
      body: r.body,
      serviceLabel: r.serviceLabel ?? "",
    });
    setAdding(true);
  }

  async function toggleFeatured(r: Review) {
    try {
      await setReviewFeaturedFn({ data: { id: r.id, featured: !r.featured } });
      toast.success(r.featured ? "Removed from featured." : "Marked as featured.");
      await refresh();
    } catch {
      toast.error("Could not update this review.");
    }
  }

  async function toggleStatus(r: Review) {
    const next = r.status === "Published" ? "Hidden" : "Published";
    try {
      await setReviewStatusFn({ data: { id: r.id, status: next } });
      toast.success(next === "Hidden" ? "Review hidden." : "Review published.");
      await refresh();
    } catch {
      toast.error("Could not update this review.");
    }
  }

  async function saveReview() {
    if (!form.authorName.trim() || !form.body.trim()) {
      toast.error("Add a customer name and review text.");
      return;
    }
    setSaving(true);
    try {
      await upsertReviewFn({
        data: {
          id: form.id,
          authorName: form.authorName.trim(),
          area: form.area.trim() || "Aberdeen",
          source: form.source.trim() || "Direct",
          sourceUrl: form.sourceUrl.trim() || null,
          rating: form.rating,
          body: form.body.trim(),
          serviceLabel: form.serviceLabel.trim() || null,
          featured: form.id ? (reviews.find((r) => r.id === form.id)?.featured ?? false) : false,
          status: form.id ? (reviews.find((r) => r.id === form.id)?.status ?? "Published") : "Published",
        },
      });
      toast.success(editing ? "Review updated." : "Review added.");
      closeForm();
      await refresh();
    } catch {
      toast.error("Could not save this review. Check the source link is a full http(s) URL.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Reviews"
        subtitle={
          pending
            ? `${pending} customer submission${pending === 1 ? "" : "s"} waiting for approval. Website submissions stay private until you publish them.`
            : "Customer testimonials shown across the website. Public submissions appear here as Draft until you publish them."
        }
        actions={
          <AdminButton onClick={() => (adding ? closeForm() : startCreate())}>
            {adding ? "Cancel" : "Add testimonial"}
          </AdminButton>
        }
      />

      {adding && (
        <section className="mt-6 space-y-4 rounded-sm border border-border p-5">
          <p className="text-sm text-muted-foreground">
            {editing ? "Edit this testimonial." : "Add a testimonial shown on the website."}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Customer name">
              <input
                className={inputClass}
                value={form.authorName}
                onChange={(e) => setForm((f) => ({ ...f, authorName: e.target.value }))}
              />
            </Field>
            <Field label="Area">
              <input
                className={inputClass}
                value={form.area}
                onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
              />
            </Field>
            <Field label="Source">
              <input
                className={inputClass}
                value={form.source}
                onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
                placeholder="Google, Facebook, MyBuilder…"
              />
            </Field>
            <Field label="Source link (optional)">
              <input
                className={inputClass}
                type="url"
                value={form.sourceUrl}
                onChange={(e) => setForm((f) => ({ ...f, sourceUrl: e.target.value }))}
                placeholder="https://… link to the original review"
              />
            </Field>
            <Field label="Rating">
              <select
                className={inputClass}
                value={form.rating}
                onChange={(e) => setForm((f) => ({ ...f, rating: Number(e.target.value) }))}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} / 5
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Related service">
              <input
                className={inputClass}
                value={form.serviceLabel}
                onChange={(e) => setForm((f) => ({ ...f, serviceLabel: e.target.value }))}
              />
            </Field>
          </div>
          <Field label="Review text">
            <textarea
              rows={3}
              className={`${inputClass} resize-none`}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
            />
          </Field>
          <AdminButton onClick={() => void saveReview()}>
            {saving ? "Saving…" : editing ? "Save changes" : "Save review"}
          </AdminButton>
        </section>
      )}

      {sorted.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">No reviews yet.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-surface">
              <tr className="border-b border-border">
                {["Review", "Customer", "Source", "Rating", "Related", "Featured", "Status", ""].map((h) => (
                  <th key={h || "actions"} className="px-4 py-3 text-[0.7rem] tracking-[0.14em] text-muted-foreground uppercase">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sorted.map((r) => (
                <tr key={r.id} className={r.status === "Draft" ? "bg-copper-soft/40 hover:bg-copper-soft/60" : "hover:bg-surface"}>
                  <td className="max-w-[280px] px-4 py-3">
                    <span className="line-clamp-2 text-muted-foreground">{r.body}</span>
                  </td>
                  <td className="px-4 py-3">{r.authorName}</td>
                  <td className="px-4 py-3 text-muted-foreground">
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
                  </td>
                  <td className="px-4 py-3">{r.rating}/5</td>
                  <td className="px-4 py-3 text-muted-foreground">{r.serviceLabel ?? "—"}</td>
                  <td className="px-4 py-3">{r.featured ? "Yes" : "—"}</td>
                  <td className="px-4 py-3">
                    <StatusPill status={r.status === "Draft" && r.source === "Website" ? "Pending" : r.status} />
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button type="button" onClick={() => startEdit(r)} className="text-sm underline underline-offset-4">
                      Edit
                    </button>{" "}
                    <button
                      type="button"
                      onClick={() => void toggleFeatured(r)}
                      className="ml-3 text-sm underline underline-offset-4"
                    >
                      {r.featured ? "Unfeature" : "Feature"}
                    </button>{" "}
                    <button
                      type="button"
                      onClick={() => void toggleStatus(r)}
                      className="ml-3 text-sm text-muted-foreground underline underline-offset-4"
                    >
                      {r.status === "Published" ? "Hide" : "Publish"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
