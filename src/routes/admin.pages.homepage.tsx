import { createFileRoute, Link } from "@tanstack/react-router";
import { GripVertical, Eye, EyeOff } from "lucide-react";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import { mediaLibrary } from "@/data/mock";

export const Route = createFileRoute("/admin/pages/homepage")({
  head: () => ({
    meta: [
      { title: "Homepage | Stoica Admin" },
      { name: "description", content: "Edit homepage sections." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Homepage | Stoica Admin" },
      { property: "og:description", content: "Edit homepage sections." },
    ],
  }),
  component: HomepageEditor,
});

const sections = ["Hero", "Service introduction", "Connectivity feature", "Projects", "About", "Reviews", "FAQ", "Final CTA"];

function HomepageEditor() {
  return (
    <AdminLayout>
      <AdminPageHeader title="Homepage" subtitle="Edit copy, choose images, reorder or hide sections." actions={<><AdminButton variant="outline">Preview</AdminButton><AdminButton>Publish changes</AdminButton></>} />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section className="rounded-sm border border-border p-5">
          <h2 className="font-display text-lg tracking-[-0.02em]">Sections</h2>
          <p className="mt-1 text-sm text-muted-foreground">Drag to reorder.</p>
          <ul className="mt-4 space-y-2">
            {sections.map((s, i) => (
              <li key={s} className="flex min-h-[48px] items-center gap-3 rounded-sm border border-border px-3">
                <GripVertical className="size-4 cursor-grab text-muted-foreground" />
                <span className="flex-1 truncate text-sm">{s}</span>
                {i === 6 ? <EyeOff className="size-4 text-muted-foreground" /> : <Eye className="size-4 text-muted-foreground" />}
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-6">
          <div className="space-y-5 rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Hero</h2>
            <Field label="Location line"><input className={inputClass} defaultValue="Aberdeen & surrounding areas" /></Field>
            <Field label="Headline"><input className={inputClass} defaultValue="Practical solutions for a better home." /></Field>
            <Field label="Supporting copy"><textarea rows={3} className={`${inputClass} resize-none`} defaultValue="Home repairs, improvements, painting and practical jobs — plus Wi-Fi, Ethernet and home networking across Aberdeen." /></Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Primary button"><input className={inputClass} defaultValue="Request a quote" /></Field>
              <Field label="Secondary button"><input className={inputClass} defaultValue="Explore our work" /></Field>
            </div>
            <div>
              <span className="eyebrow">Hero image</span>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {mediaLibrary.slice(0, 4).map((m, i) => (
                  <button key={m.name} type="button" className={`media-frame aspect-square ${i === 0 ? "ring-2 ring-primary" : ""}`}>
                    <img src={m.src} alt="" loading="lazy" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-5 rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Connectivity feature</h2>
            <Field label="Headline"><input className={inputClass} defaultValue="Your home should be connected wherever you need it." /></Field>
            <Field label="Body"><textarea rows={3} className={`${inputClass} resize-none`} defaultValue="Weak signal? Dropped connections? The house gets assessed first, then a practical solution is recommended." /></Field>
          </div>

          <Link to="/admin/pages" className="block text-center text-sm underline underline-offset-4">Back to pages</Link>
        </section>
      </div>
    </AdminLayout>
  );
}
