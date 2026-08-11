import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, StatusPill, inputClass } from "@/components/admin/AdminLayout";
import { deletePriceItemFn, fetchAllPriceItemsFn, upsertPriceItemFn } from "@/lib/content";
import { formatGbp, parsePoundsInput, penceToPoundsInput, type PriceUnit } from "@/lib/money";

export const Route = createFileRoute("/admin/prices")({
  loader: async () => {
    const prices = await fetchAllPriceItemsFn();
    return { prices };
  },
  head: () => ({
    meta: [
      { title: "Prices | Stoica Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPrices,
});

type Price = Awaited<ReturnType<typeof fetchAllPriceItemsFn>>[number];

const emptyForm = {
  id: undefined as string | undefined,
  name: "",
  description: "",
  unit: "job" as PriceUnit,
  unitAmount: "",
  active: true,
};

function AdminPrices() {
  const { prices } = Route.useLoaderData();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return prices;
    return prices.filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(q));
  }, [prices, query]);

  function closeForm() {
    setForm(emptyForm);
    setEditing(false);
  }

  function startCreate() {
    setForm(emptyForm);
    setEditing(true);
  }

  function startEdit(p: Price) {
    setForm({
      id: p.id,
      name: p.name,
      description: p.description,
      unit: p.unit,
      unitAmount: penceToPoundsInput(p.unitAmountPence),
      active: p.active,
    });
    setEditing(true);
  }

  async function save() {
    if (!form.name.trim()) {
      toast.error("Add a job name.");
      return;
    }
    setSaving(true);
    try {
      await upsertPriceItemFn({
        data: {
          id: form.id,
          name: form.name.trim(),
          description: form.description.trim(),
          unit: form.unit,
          unitAmountPence: parsePoundsInput(form.unitAmount),
          active: form.active,
        },
      });
      toast.success(form.id ? "Price updated." : "Price added.");
      closeForm();
      await router.invalidate();
    } catch {
      toast.error("Could not save this price.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(p: Price) {
    if (!confirm(`Remove “${p.name}” from the price book?`)) return;
    try {
      const result = await deletePriceItemFn({ data: { id: p.id } });
      toast.success(result.mode === "deactivated" ? "Price deactivated (used on existing quotes)." : "Price removed.");
      await router.invalidate();
    } catch {
      toast.error("Could not remove this price.");
    }
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Prices"
        subtitle="Job types and rates used when building quotes. Add real prices whenever you are ready — the catalogue can start empty."
        actions={
          <AdminButton onClick={() => (editing ? closeForm() : startCreate())}>
            {editing ? "Cancel" : "Add price"}
          </AdminButton>
        }
      />

      {editing && (
        <section className="mt-6 space-y-4 rounded-sm border border-border p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Job / price name">
              <input className={inputClass} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. TV wall mounting" />
            </Field>
            <Field label="Unit">
              <select className={inputClass} value={form.unit} onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value as PriceUnit }))}>
                <option value="job">Per job</option>
                <option value="hour">Per hour</option>
                <option value="item">Per item</option>
                <option value="metre">Per metre</option>
              </select>
            </Field>
            <Field label="Unit price (GBP)">
              <input className={inputClass} value={form.unitAmount} onChange={(e) => setForm((f) => ({ ...f, unitAmount: e.target.value }))} placeholder="0.00" inputMode="decimal" />
            </Field>
            <Field label="Active">
              <select className={inputClass} value={form.active ? "yes" : "no"} onChange={(e) => setForm((f) => ({ ...f, active: e.target.value === "yes" }))}>
                <option value="yes">Yes — available in quote builder</option>
                <option value="no">No — hidden</option>
              </select>
            </Field>
          </div>
          <Field label="Notes (optional)">
            <input className={inputClass} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="What’s included, exclusions…" />
          </Field>
          <AdminButton onClick={() => void save()}>{saving ? "Saving…" : form.id ? "Save changes" : "Save price"}</AdminButton>
        </section>
      )}

      <div className="mt-6">
        <input
          className={`${inputClass} max-w-sm`}
          placeholder="Search prices…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">
          {prices.length === 0 ? "No prices yet. Add the first job rate when you are ready." : "No prices match that search."}
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-surface">
              <tr className="border-b border-border">
                {["Job", "Unit", "Price", "Status", ""].map((h) => (
                  <th key={h || "actions"} className="px-4 py-3 text-[0.7rem] tracking-[0.14em] text-muted-foreground uppercase">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-surface">
                  <td className="px-4 py-3">
                    <p className="font-medium">{p.name}</p>
                    {p.description ? <p className="mt-1 text-xs text-muted-foreground">{p.description}</p> : null}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{p.unit}</td>
                  <td className="px-4 py-3">{formatGbp(p.unitAmountPence)}</td>
                  <td className="px-4 py-3">
                    <StatusPill status={p.active ? "Published" : "Hidden"} />
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button type="button" className="text-sm underline underline-offset-4" onClick={() => startEdit(p)}>
                      Edit
                    </button>{" "}
                    <button type="button" className="ml-3 text-sm text-muted-foreground underline underline-offset-4" onClick={() => void remove(p)}>
                      Remove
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
