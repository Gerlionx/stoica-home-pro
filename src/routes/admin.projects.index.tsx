import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { AdminLayout, AdminPageHeader, StatusPill } from "@/components/admin/AdminLayout";
import { fetchAllProjectsAdminFn } from "@/lib/content";

export const Route = createFileRoute("/admin/projects/")({
  loader: async () => {
    const projects = await fetchAllProjectsAdminFn();
    return { projects };
  },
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

const filters = ["All", "Home", "Garden", "Connectivity", "Published", "Draft"];

function AdminProjects() {
  const { projects } = Route.useLoaderData();
  const [f, setF] = useState("All");
  const rows = projects.filter((p) => f === "All" || p.category === f || p.status === f);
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
        {filters.map((f2) => (
          <button key={f2} type="button" onClick={() => setF(f2)} className={`min-h-[40px] rounded-sm border px-4 text-[0.8rem] ${f === f2 ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface"}`}>{f2}</button>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">No projects match this filter yet.</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((p) => (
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
      )}
    </AdminLayout>
  );
}
