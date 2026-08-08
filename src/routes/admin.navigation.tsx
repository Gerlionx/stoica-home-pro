import { createFileRoute } from "@tanstack/react-router";
import { GripVertical } from "lucide-react";
import { AdminButton, AdminLayout, AdminPageHeader, Toggle } from "@/components/admin/AdminLayout";

export const Route = createFileRoute("/admin/navigation")({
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

const main = ["Services", "Our Work", "About", "Areas We Cover", "Contact"];
const footer = ["Privacy", "Cookies", "Terms"];

function AdminNavigation() {
  return (
    <AdminLayout>
      <AdminPageHeader title="Navigation" subtitle="Control what appears in the menu and footer." actions={<AdminButton>Save changes</AdminButton>} />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {[["Main menu", main], ["Footer links", footer]].map(([label, items]) => (
          <section key={label as string} className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">{label as string}</h2>
            <ul className="mt-4 space-y-2">
              {(items as string[]).map((i) => (
                <li key={i} className="flex min-h-[48px] items-center gap-3 rounded-sm border border-border px-3">
                  <GripVertical className="size-4 cursor-grab text-muted-foreground" />
                  <span className="flex-1 truncate text-sm">{i}</span>
                  <span className="text-xs text-muted-foreground">Visible</span>
                </li>
              ))}
            </ul>
            <div className="mt-3"><AdminButton variant="outline">Add link</AdminButton></div>
          </section>
        ))}
        <section className="rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Header options</h2>
          <div className="mt-3">
            <Toggle label="Show phone number in header" defaultOn />
            <Toggle label="Show quote button" defaultOn />
            <Toggle label="Show mobile call bar" defaultOn />
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
