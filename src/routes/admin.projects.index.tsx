import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { AdminLayout, AdminPageHeader, StatusPill } from "@/components/admin/AdminLayout";
import { projects } from "@/data/mock";

export const Route = createFileRoute("/admin/projects/")({
  head: () => ({
    meta: [
      { title: "Projects | Stoica Admin" },
      { name: "description", content: "Manage project case studies." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Projects | Stoica Admin" },
      { property: "og:description", content: "Manage project case studies." },
    ],
  }),
  component: AdminProjects,
});

function AdminProjects() {
  return (
    <AdminLayout>
      <AdminPageHeader
        title="Projects"
        subtitle="Case studies shown under Our Work."
        actions={
          <Link to="/admin/projects/new" className="inline-flex min-h-[40px] items-center gap-2 rounded-sm bg-primary px-4 text-[0.8rem] font-medium text-primary-foreground">
            <Plus className="size-4" /> Add project
          </Link>
        }
      />
      <div className="mt-6 flex flex-wrap gap-2">
        {["All", "Home", "Garden", "Connectivity", "Published", "Draft"].map((f) => (
          <button key={f} type="button" className="min-h-[40px] rounded-sm border border-border bg-surface px-4 text-[0.8rem]">{f}</button>
        ))}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <Link key={p.slug} to="/admin/projects/$slug" params={{ slug: p.slug }} className="rounded-sm border border-border p-3 hover:bg-surface">
            <div className="media-frame aspect-[4/3]"><img src={p.image} alt="" loading="lazy" className="size-full object-cover" /></div>
            <div className="mt-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{p.title}</p>
                <p className="truncate text-sm text-muted-foreground">{p.location} · {p.category}</p>
                <p className="mt-1 text-xs text-muted-foreground">{p.date}</p>
              </div>
              <StatusPill status={p.status} />
            </div>
          </Link>
        ))}
      </div>
    </AdminLayout>
  );
}
