import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminLayout, AdminPageHeader, StatusPill } from "@/components/admin/AdminLayout";
import { fetchAllQuotesFn } from "@/lib/content";
import { formatGbp } from "@/lib/money";

export const Route = createFileRoute("/admin/quotes/")({
  loader: async () => {
    const quotes = await fetchAllQuotesFn();
    return { quotes };
  },
  head: () => ({
    meta: [
      { title: "Quotes | Stoica Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminQuotes,
});

function AdminQuotes() {
  const { quotes } = Route.useLoaderData();

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Quotes"
        subtitle="Quotations generated from enquiries. Open an enquiry and choose Create quote to start."
      />

      {quotes.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">
          No quotes yet. Open an enquiry and use <strong>Create quote</strong>.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-surface">
              <tr className="border-b border-border">
                {["Quote", "Customer", "Total", "Status", "Updated", ""].map((h) => (
                  <th key={h || "actions"} className="px-4 py-3 text-[0.7rem] tracking-[0.14em] text-muted-foreground uppercase">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {quotes.map((q) => (
                <tr key={q.id} className="hover:bg-surface">
                  <td className="px-4 py-3 font-medium">{q.quoteNumber}</td>
                  <td className="px-4 py-3">
                    <p>{q.customerName}</p>
                    <p className="text-xs text-muted-foreground">{q.customerArea || q.customerPostcode || "—"}</p>
                  </td>
                  <td className="px-4 py-3">{formatGbp(q.totalPence)}</td>
                  <td className="px-4 py-3">
                    <StatusPill status={q.status === "Ready" ? "Published" : "Draft"} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(q.updatedAt).toLocaleDateString("en-GB")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to="/admin/quotes/$id" params={{ id: q.id }} className="underline underline-offset-4">
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
