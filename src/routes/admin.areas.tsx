import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, Toggle, inputClass } from "@/components/admin/AdminLayout";
import { fetchAllAreasFn, setAreaActiveFn, upsertAreaFn } from "@/lib/content";

export const Route = createFileRoute("/admin/areas")({
  loader: async () => {
    const areas = await fetchAllAreasFn();
    return { areas };
  },
  head: () => ({
    meta: [
      { title: "Areas | Stoica Admin" },
      { name: "description", content: "Manage service areas." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Areas | Stoica Admin" },
      { property: "og:description", content: "Manage service areas." },
    ],
  }),
  component: AdminAreas,
});

type Area = Awaited<ReturnType<typeof fetchAllAreasFn>>[number];

const emptyForm = {
  id: undefined as string | undefined,
  name: "",
  priority: "Secondary" as "Primary" | "Secondary" | "On request",
  description: "",
  postcodePrefixes: "",
  mapSouth: "",
  mapWest: "",
  mapNorth: "",
  mapEast: "",
  active: true,
  sortOrder: 0,
};

function AdminAreas() {
  const { areas } = Route.useLoaderData();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  function closeForm() {
    setForm(emptyForm);
    setEditing(false);
  }

  function startCreate() {
    setForm({ ...emptyForm, sortOrder: areas.length });
    setEditing(true);
  }

  function startEdit(a: Area) {
    setForm({
      id: a.id,
      name: a.name,
      priority: a.priority,
      description: a.description,
      postcodePrefixes: a.postcodePrefixes ?? "",
      mapSouth: a.mapSouth ?? "",
      mapWest: a.mapWest ?? "",
      mapNorth: a.mapNorth ?? "",
      mapEast: a.mapEast ?? "",
      active: a.active,
      sortOrder: a.sortOrder,
    });
    setEditing(true);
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

  async function saveArea() {
    if (!form.name.trim()) {
      toast.error("Add an area name.");
      return;
    }
    setSaving(true);
    try {
      await upsertAreaFn({
        data: {
          id: form.id,
          name: form.name.trim(),
          priority: form.priority,
          active: form.active,
          description: form.description.trim(),
          postcodePrefixes: form.postcodePrefixes.trim(),
          mapSouth: form.mapSouth.trim() || null,
          mapWest: form.mapWest.trim() || null,
          mapNorth: form.mapNorth.trim() || null,
          mapEast: form.mapEast.trim() || null,
          sortOrder: form.sortOrder,
        },
      });
      toast.success(form.id ? "Area updated." : "Area added.");
      closeForm();
      await router.invalidate();
    } catch {
      toast.error("Could not save this area.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Service areas"
        subtitle="Towns shown on Areas We Cover, with postcode districts for the checker and map outlines."
        actions={
          <AdminButton onClick={() => (editing ? closeForm() : startCreate())}>
            {editing ? "Cancel" : "Add area"}
          </AdminButton>
        }
      />

      {editing && (
        <section className="mt-6 space-y-4 rounded-sm border border-border p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Area name">
              <input className={inputClass} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </Field>
            <Field label="Priority">
              <select
                className={inputClass}
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as typeof f.priority }))}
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
          <Field label="Postcode districts">
            <input
              className={inputClass}
              value={form.postcodePrefixes}
              onChange={(e) => setForm((f) => ({ ...f, postcodePrefixes: e.target.value }))}
              placeholder="e.g. AB15, AB16"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Map south">
              <input className={inputClass} value={form.mapSouth} onChange={(e) => setForm((f) => ({ ...f, mapSouth: e.target.value }))} placeholder="57.10" />
            </Field>
            <Field label="Map west">
              <input className={inputClass} value={form.mapWest} onChange={(e) => setForm((f) => ({ ...f, mapWest: e.target.value }))} placeholder="-2.20" />
            </Field>
            <Field label="Map north">
              <input className={inputClass} value={form.mapNorth} onChange={(e) => setForm((f) => ({ ...f, mapNorth: e.target.value }))} placeholder="57.19" />
            </Field>
            <Field label="Map east">
              <input className={inputClass} value={form.mapEast} onChange={(e) => setForm((f) => ({ ...f, mapEast: e.target.value }))} placeholder="-2.05" />
            </Field>
          </div>
          <AdminButton onClick={() => void saveArea()}>{saving ? "Saving…" : form.id ? "Save changes" : "Save area"}</AdminButton>
        </section>
      )}

      {areas.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">No service areas yet.</p>
      ) : (
        <ul className="mt-6 divide-y divide-border rounded-sm border border-border">
          {areas.map((a) => (
            <li key={a.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_8rem_auto] sm:items-center">
              <div className="min-w-0">
                <p className="font-medium">{a.name}</p>
                <p className="truncate text-sm text-muted-foreground">{a.description}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  Postcodes: {a.postcodePrefixes?.trim() || "—"}
                </p>
              </div>
              <span className="text-sm text-muted-foreground">{a.priority}</span>
              <div className="flex items-center gap-4 justify-self-end">
                <button type="button" className="text-sm underline underline-offset-4" onClick={() => startEdit(a)}>
                  Edit
                </button>
                <Toggle label="Active" defaultOn={a.active} onChange={() => void toggleActive(a.id, a.active)} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminLayout>
  );
}
