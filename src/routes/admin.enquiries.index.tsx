import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminLayout, AdminPageHeader, StatusPill } from "@/components/admin/AdminLayout";
import { enquiries } from "@/data/mock";

export const Route = createFileRoute("/admin/enquiries/")({
  head: () => ({
    meta: [
      { title: "Enquiries | Stoica Admin" },
      { name: "description", content: "Enquiry inbox prototype." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Enquiries | Stoica Admin" },
      { property: "og:description", content: "Enquiry inbox prototype." },
    ],
  }),
  component: AdminEnquiries,
});

function AdminEnquiries() {
  return (
    <AdminLayout>
      <AdminPageHeader title="Enquiries" subtitle="Sample enquiries for the prototype." />
      <div className="mt-6 flex flex-wrap gap-2">
        {["All", "New", "Contacted", "Quote needed", "Quoted", "Booked", "Completed", "Closed"].map((f) => (
          <button key={f} type="button" className="min-h-[40px] rounded-sm border border-border bg-surface px-4 text-[0.8rem]">{f}</button>
        ))}
      </div>
      <ul className="mt-6 divide-y divide-border rounded-sm border border-border">
        {enquiries.map((e) => (
          <li key={e.id}>
            <Link to="/admin/enquiries/$id" params={{ id: e.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 hover:bg-surface">
              <div className="min-w-0">
                <p className="truncate font-medium">{e.name} — {e.service}</p>
                <p className="truncate text-sm text-muted-foreground">{e.problem}</p>
                <p className="mt-1 text-xs text-muted-foreground">{e.area} · {e.received} · Prefers {e.contact}</p>
              </div>
              <StatusPill status={e.status} />
            </Link>
          </li>
        ))}
      </ul>
    </AdminLayout>
  );
}
