import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { GripVertical, X } from "lucide-react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Toggle, inputClass } from "@/components/admin/AdminLayout";
import { fetchSiteSettingsAdminFn, updateSiteSettingsFn } from "@/lib/content";

const defaultNav = [
  { label: "Services", to: "/services" },
  { label: "Our Work", to: "/projects" },
  { label: "About", to: "/about" },
  { label: "Areas We Cover", to: "/areas" },
  { label: "Contact", to: "/contact" },
];

export const Route = createFileRoute("/admin/navigation")({
  loader: async () => {
    const siteSettings = await fetchSiteSettingsAdminFn();
    return { siteSettings };
  },
  head: () => ({
    meta: [
      { title: "Navigation | Stoica Admin" },
      { name: "description", content: "Manage site navigation." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Navigation | Stoica Admin" },
      { property: "og:description", content: "Manage site navigation." },
    ],
  }),
  component: AdminNavigation,
});

function AdminNavigation() {
  const { siteSettings } = Route.useLoaderData();
  const [items, setItems] = useState<{ label: string; to: string }[]>(
    siteSettings?.navigationJson?.length ? siteSettings.navigationJson : defaultNav,
  );
  const [newLabel, setNewLabel] = useState("");
  const [newTo, setNewTo] = useState("");
  const [saving, setSaving] = useState(false);

  function removeItem(i: number) {
    setItems((list) => list.filter((_, k) => k !== i));
  }

  function addItem() {
    if (!newLabel.trim() || !newTo.trim()) return;
    setItems((list) => [...list, { label: newLabel.trim(), to: newTo.trim() }]);
    setNewLabel("");
    setNewTo("");
  }

  async function save() {
    setSaving(true);
    try {
      await updateSiteSettingsFn({ data: { navigationJson: items } });
      toast.success("Navigation saved.");
    } catch {
      toast.error("Could not save navigation.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout>
      <AdminPageHeader title="Navigation" subtitle="Control what appears in the main menu." actions={<AdminButton onClick={() => void save()}>{saving ? "Saving…" : "Save changes"}</AdminButton>} />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Main menu</h2>
          <ul className="mt-4 space-y-2">
            {items.map((item, i) => (
              <li key={i} className="flex min-h-[48px] items-center gap-3 rounded-sm border border-border px-3">
                <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground" />
                <input
                  className="flex-1 bg-transparent text-sm outline-none"
                  value={item.label}
                  onChange={(e) => setItems((list) => list.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))}
                />
                <input
                  className="w-32 shrink-0 bg-transparent text-xs text-muted-foreground outline-none"
                  value={item.to}
                  onChange={(e) => setItems((list) => list.map((x, k) => (k === i ? { ...x, to: e.target.value } : x)))}
                />
                <button type="button" onClick={() => removeItem(i)} aria-label="Remove"><X className="size-4 text-muted-foreground" /></button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2">
            <input className={`${inputClass} flex-1`} placeholder="Label" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} />
            <input className={`${inputClass} w-32`} placeholder="/path" value={newTo} onChange={(e) => setNewTo(e.target.value)} />
            <AdminButton variant="outline" onClick={addItem}>Add</AdminButton>
          </div>
        </section>
        <section className="rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Header options</h2>
          <div className="mt-3">
            <Toggle label="Show phone number in header" defaultOn />
            <Toggle label="Show quote button" defaultOn />
            <Toggle label="Show mobile call bar" defaultOn />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">These display options are fixed in this build; the menu items above are saved to the site.</p>
        </section>
      </div>
    </AdminLayout>
  );
}
