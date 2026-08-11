import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Upload, Image as ImageIcon, FileText } from "lucide-react";
import { AdminCard, AdminLayout, AdminPageHeader, StatusPill } from "@/components/admin/AdminLayout";
import { fetchAllEnquiriesFn, fetchDashboardStatsFn } from "@/lib/content";

export const Route = createFileRoute("/admin/")({
  loader: async () => {
    const [stats, enquiries] = await Promise.all([fetchDashboardStatsFn(), fetchAllEnquiriesFn()]);
    return { stats, enquiries };
  },
  head: () => ({
    meta: [
      { title: "Dashboard | Stoica Admin" },
      { name: "description", content: "Admin dashboard for Stoica Home Services." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Stoica Admin" },
      { property: "og:description", content: "Content and enquiry management." },
    ],
  }),
  component: AdminDashboard,
});

const quickActions = [
  { label: "Add service", to: "/admin/services/new", icon: Plus },
  { label: "Add project", to: "/admin/projects/new", icon: Plus },
  { label: "Edit homepage", to: "/admin/pages/homepage", icon: FileText },
  { label: "View enquiries", to: "/admin/enquiries", icon: FileText },
  { label: "Upload photos", to: "/admin/media", icon: Upload },
] as const;

function AdminDashboard() {
  const { stats, enquiries } = Route.useLoaderData();
  return (
    <AdminLayout>
      <AdminPageHeader title="Good morning, Alin" subtitle="Here's what's waiting today." />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminCard label="New enquiries" value={String(stats.newEnquiries)} note="Awaiting first contact" />
        <AdminCard label="Open enquiries" value={String(stats.openEnquiries)} note="In progress" />
        <AdminCard label="Published services" value={String(stats.publishedServices)} />
        <AdminCard label="Published projects" value={String(stats.publishedProjects)} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-sm border border-border">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-display text-lg tracking-[-0.02em]">Recent enquiries</h2>
            <Link to="/admin/enquiries" className="text-[0.8rem] underline underline-offset-4">View all</Link>
          </div>
          <ul className="divide-y divide-border">
            {enquiries.length === 0 && (
              <li className="px-5 py-8 text-center text-sm text-muted-foreground">No enquiries yet.</li>
            )}
            {enquiries.slice(0, 5).map((e) => (
              <li key={e.id}>
                <Link to="/admin/enquiries/$id" params={{ id: e.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 hover:bg-surface">
                  <div className="min-w-0">
                    <p className="truncate text-[0.95rem] font-medium">{e.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{e.problem}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{e.area} · {e.receivedLabel} · {e.preferredContact}</p>
                  </div>
                  <StatusPill status={e.status} />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Quick actions</h2>
            <div className="mt-4 grid gap-2">
              {quickActions.map((a) => (
                <Link key={a.label} to={a.to} className="flex min-h-[44px] items-center gap-3 rounded-sm border border-border px-3 text-[0.9rem] hover:bg-surface">
                  <a.icon className="size-4 text-muted-foreground" /> {a.label}
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Website status</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between"><dt className="text-muted-foreground">Site</dt><dd><StatusPill status="Published" /></dd></div>
              <div className="flex items-center justify-between"><dt className="text-muted-foreground">Domain</dt><dd>stoicahomeservices.co.uk</dd></div>
              <div className="flex items-center justify-between"><dt className="text-muted-foreground">Draft items</dt><dd>{stats.draftItems}</dd></div>
            </dl>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Recent activity</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-3"><ImageIcon className="mt-0.5 size-3.5 shrink-0" /> 4 photos added to “Garden office connectivity”</li>
              <li className="flex gap-3"><FileText className="mt-0.5 size-3.5 shrink-0" /> “Wi-Fi &amp; home networking” updated</li>
              <li className="flex gap-3"><Plus className="mt-0.5 size-3.5 shrink-0" /> New project draft “Alcove shelving install”</li>
            </ul>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
