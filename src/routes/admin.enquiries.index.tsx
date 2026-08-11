import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AdminLayout, AdminPageHeader, StatusPill } from "@/components/admin/AdminLayout";
import { fetchAllEnquiriesFn } from "@/lib/content";

export const Route = createFileRoute("/admin/enquiries/")({
  loader: async () => {
    const enquiries = await fetchAllEnquiriesFn();
    return { enquiries };
  },
  head: () => ({
    meta: [
      { title: "Enquiries | Stoica Admin" },
      { name: "description", content: "Enquiry inbox." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Enquiries | Stoica Admin" },
      { property: "og:description", content: "Enquiry inbox." },
    ],
  }),
  component: AdminEnquiries,
});

const filters = ["All", "New", "Contacted", "Quote needed", "Quoted", "Booked", "Completed", "Closed"];

function AdminEnquiries() {
  const { enquiries } = Route.useLoaderData();
  const [f, setF] = useState("All");
  const rows = enquiries.filter((e) => f === "All" || e.status === f);
  return (
    <AdminLayout>
      <AdminPageHeader title="Enquiries" subtitle={`${enquiries.length} enquir${enquiries.length === 1 ? "y" : "ies"} received.`} />
      <div className="mt-6 flex flex-wrap gap-2">
        {filters.map((x) => (
          <button
            key={x}
            type="button"
            onClick={() => setF(x)}
            className={`min-h-[40px] rounded-sm border px-4 text-[0.8rem] ${f === x ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface"}`}
          >
            {x}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">No enquiries match this filter.</p>
      ) : (
        <ul className="mt-6 divide-y divide-border rounded-sm border border-border">
          {rows.map((e) => (
            <li key={e.id}>
              <Link to="/admin/enquiries/$id" params={{ id: e.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 hover:bg-surface">
                <div className="min-w-0">
                  <p className="truncate font-medium">{e.name}{e.serviceLabel ? ` — ${e.serviceLabel}` : ""}</p>
                  <p className="truncate text-sm text-muted-foreground">{e.problem}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{e.area || "Area not given"} · {e.receivedLabel} · Prefers {e.preferredContact}</p>
                </div>
                <StatusPill status={e.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AdminLayout>
  );
}
