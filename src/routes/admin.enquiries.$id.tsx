import { createFileRoute, Link } from "@tanstack/react-router";
import { Phone, MessageCircle, Mail, FileText, Check } from "lucide-react";
import { AdminButton, AdminLayout, AdminPageHeader, StatusPill, inputClass } from "@/components/admin/AdminLayout";
import { enquiries, mediaLibrary } from "@/data/mock";

export const Route = createFileRoute("/admin/enquiries/$id")({
  head: () => ({
    meta: [
      { title: "Enquiry | Stoica Admin" },
      { name: "description", content: "Enquiry detail prototype." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Enquiry | Stoica Admin" },
      { property: "og:description", content: "Enquiry detail prototype." },
    ],
  }),
  component: EnquiryDetail,
});

function EnquiryDetail() {
  const { id } = Route.useParams();
  const e = enquiries.find((x) => x.id === id) ?? enquiries[0]!;
  return (
    <AdminLayout>
      <AdminPageHeader
        title={e.name}
        subtitle={`${e.service} · ${e.area} · ${e.received}`}
        actions={<><AdminButton variant="outline"><Phone className="size-4" /> Call</AdminButton><AdminButton variant="outline"><MessageCircle className="size-4" /> WhatsApp</AdminButton><AdminButton variant="outline"><Mail className="size-4" /> Email</AdminButton><AdminButton><FileText className="size-4" /> Create quote</AdminButton></>}
      />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Problem description</h2>
            <p className="mt-3 text-[0.98rem] leading-relaxed text-muted-foreground">{e.problem}. SAMPLE CONTENT — the full message submitted through the quote flow would appear here, in the customer's own words.</p>
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Photos</h2>
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {mediaLibrary.slice(0, 4).map((m) => (
                <div key={m.name} className="media-frame aspect-square"><img src={m.src} alt="" loading="lazy" className="size-full object-cover" /></div>
              ))}
            </div>
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Internal notes</h2>
            <textarea rows={4} className={`${inputClass} mt-3 resize-none`} placeholder="Notes for yourself — never shown to the customer." />
            <div className="mt-3"><AdminButton variant="outline">Save note</AdminButton></div>
          </section>
        </div>
        <aside className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Status</h2>
            <div className="mt-3"><StatusPill status={e.status} /></div>
            <select className={`${inputClass} mt-3`} defaultValue={e.status}>
              {["New", "Contacted", "Quote needed", "Quoted", "Booked", "Completed", "Closed"].map((s) => <option key={s}>{s}</option>)}
            </select>
            <div className="mt-3"><AdminButton><Check className="size-4" /> Mark contacted</AdminButton></div>
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Customer</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Name</dt><dd>{e.name}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Phone</dt><dd>07000 000000</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Email</dt><dd>sample@example.co.uk</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Prefers</dt><dd>{e.contact}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Location</dt><dd>{e.area}</dd></div>
            </dl>
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Timeline</h2>
            <ul className="mt-3 space-y-3 text-sm text-muted-foreground">
              <li>Enquiry received — {e.received}</li>
              <li>Photos attached — 4 images</li>
              <li>No contact recorded yet</li>
            </ul>
          </section>
          <Link to="/admin/enquiries" className="block text-center text-sm underline underline-offset-4">Back to enquiries</Link>
        </aside>
      </div>
    </AdminLayout>
  );
}
