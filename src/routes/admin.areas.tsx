import { createFileRoute } from "@tanstack/react-router";
import { AdminButton, AdminLayout, AdminPageHeader, Toggle } from "@/components/admin/AdminLayout";
import { areas } from "@/data/mock";

export const Route = createFileRoute("/admin/areas")({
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

function AdminAreas() {
  return (
    <AdminLayout>
      <AdminPageHeader title="Service areas" subtitle="Sample areas to be verified before launch." actions={<AdminButton>Add area</AdminButton>} />
      <ul className="mt-6 divide-y divide-border rounded-sm border border-border">
        {areas.map((a) => (
          <li key={a.name} className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_8rem_12rem] sm:items-center">
            <div className="min-w-0">
              <p className="font-medium">{a.name}</p>
              <p className="truncate text-sm text-muted-foreground">{a.note}</p>
            </div>
            <span className="text-sm text-muted-foreground">{a.priority}</span>
            <Toggle label="Active" defaultOn={a.active} />
          </li>
        ))}
      </ul>
    </AdminLayout>
  );
}
