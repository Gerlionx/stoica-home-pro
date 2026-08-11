import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { AdminLayout, AdminPageHeader, StatusPill } from "@/components/admin/AdminLayout";
import { fetchAllServicesAdminFn } from "@/lib/content";

export const Route = createFileRoute("/admin/services/")({
  loader: async () => {
    const services = await fetchAllServicesAdminFn();
    return { services };
  },
  head: () => ({
    meta: [
      { title: "Services | Stoica Admin" },
      { name: "description", content: "Manage published services." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Services | Stoica Admin" },
      { property: "og:description", content: "Manage published services." },
    ],
  }),
  component: AdminServices,
});

const filters = ["All", "Home", "Garden", "Connectivity", "Published", "Draft", "Hidden"];

function AdminServices() {
  const { services } = Route.useLoaderData();
  const [f, setF] = useState("All");
  const rows = services.filter((s) => f === "All" || s.family === f || s.status === f);
  return (
    <AdminLayout>
      <AdminPageHeader
        title="Services"
        subtitle="Everything shown under Services on the website."
        actions={
          <Link to="/admin/services/new" className="inline-flex min-h-[40px] items-center gap-2 rounded-sm bg-primary px-4 text-[0.8rem] font-medium text-primary-foreground">
            <Plus className="size-4" /> Add service
          </Link>
        }
      />
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {filters.map((x) => (
          <button key={x} type="button" onClick={() => setF(x)}
            className={`min-h-[40px] rounded-sm border px-4 text-[0.8rem] ${f === x ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface"}`}>
            {x}
          </button>
        ))}
        <div className="ml-auto flex min-h-[40px] items-center gap-2 rounded-sm border border-border bg-surface px-3">
          <Search className="size-3.5 text-muted-foreground" />
          <input placeholder="Search services" className="h-9 w-44 bg-transparent text-sm outline-none" />
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">No services match this filter yet.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-surface">
              <tr className="border-b border-border">
                {["Service", "Category", "Price", "Status", "Featured", "Last updated"].map((h) => (
                  <th key={h} className="px-4 py-3 text-[0.7rem] tracking-[0.14em] text-muted-foreground uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((s) => (
                <tr key={s.slug} className="hover:bg-surface">
                  <td className="px-4 py-3">
                    <Link to="/admin/services/$slug" params={{ slug: s.slug }} className="flex items-center gap-3 font-medium">
                      <img src={s.image} alt="" loading="lazy" className="size-10 rounded-sm object-cover" />
                      {s.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{s.family}</td>
                  <td className="px-4 py-3 text-muted-foreground">{s.price}</td>
                  <td className="px-4 py-3"><StatusPill status={s.status} /></td>
                  <td className="px-4 py-3 text-muted-foreground">{s.featured ? "Yes" : "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{s.updated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
