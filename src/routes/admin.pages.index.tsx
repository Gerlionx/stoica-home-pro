import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminLayout, AdminPageHeader, StatusPill } from "@/components/admin/AdminLayout";

export const Route = createFileRoute("/admin/pages/")({
  head: () => ({
    meta: [
      { title: "Pages | Stoica Admin" },
      { name: "description", content: "Manage page content." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Pages | Stoica Admin" },
      { property: "og:description", content: "Manage page content." },
    ],
  }),
  component: AdminPages,
});

const pages = [
  { name: "Homepage", to: "/admin/pages/homepage", updated: "Today, 08:15" },
  { name: "About", to: "/admin/pages/homepage", updated: "12 Jul 2026" },
  { name: "Contact", to: "/admin/pages/homepage", updated: "09 Jul 2026" },
  { name: "FAQ", to: "/admin/pages/homepage", updated: "02 Jul 2026" },
  { name: "Areas", to: "/admin/pages/homepage", updated: "28 Jun 2026" },
];

function AdminPages() {
  return (
    <AdminLayout>
      <AdminPageHeader title="Pages" subtitle="Edit the words and images on each page." />
      <ul className="mt-6 divide-y divide-border rounded-sm border border-border">
        {pages.map((p) => (
          <li key={p.name}>
            <Link to={p.to} className="flex min-h-[64px] items-center justify-between gap-4 px-4 py-4 hover:bg-surface">
              <span className="min-w-0"><span className="block font-medium">{p.name}</span><span className="block text-sm text-muted-foreground">Updated {p.updated}</span></span>
              <StatusPill status="Published" />
            </Link>
          </li>
        ))}
      </ul>
    </AdminLayout>
  );
}
