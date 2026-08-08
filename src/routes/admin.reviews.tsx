import { createFileRoute } from "@tanstack/react-router";
import { AdminButton, AdminLayout, AdminPageHeader, StatusPill } from "@/components/admin/AdminLayout";
import { reviews } from "@/data/mock";

export const Route = createFileRoute("/admin/reviews")({
  head: () => ({
    meta: [
      { title: "Reviews | Stoica Admin" },
      { name: "description", content: "Manage customer reviews." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Reviews | Stoica Admin" },
      { property: "og:description", content: "Manage customer reviews." },
    ],
  }),
  component: AdminReviews,
});

function AdminReviews() {
  return (
    <AdminLayout>
      <AdminPageHeader title="Reviews" subtitle="All entries below are clearly marked sample content." actions={<AdminButton>Add testimonial</AdminButton>} />
      <div className="mt-6 overflow-x-auto rounded-sm border border-border">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-surface"><tr className="border-b border-border">
            {["Review", "Customer", "Source", "Rating", "Related", "Featured", "Status", ""].map((h) => (
              <th key={h} className="px-4 py-3 text-[0.7rem] tracking-[0.14em] text-muted-foreground uppercase">{h}</th>
            ))}
          </tr></thead>
          <tbody className="divide-y divide-border">
            {reviews.map((r, i) => (
              <tr key={i} className="hover:bg-surface">
                <td className="max-w-[280px] px-4 py-3"><span className="line-clamp-2 text-muted-foreground">{r.body}</span></td>
                <td className="px-4 py-3">{r.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{r.source}</td>
                <td className="px-4 py-3">{r.rating}/5</td>
                <td className="px-4 py-3 text-muted-foreground">{r.service}</td>
                <td className="px-4 py-3">{i === 0 ? "Yes" : "—"}</td>
                <td className="px-4 py-3"><StatusPill status="Published" /></td>
                <td className="px-4 py-3 text-right whitespace-nowrap"><button type="button" className="text-sm underline underline-offset-4">Feature</button> <button type="button" className="ml-3 text-sm text-muted-foreground underline underline-offset-4">Hide</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
