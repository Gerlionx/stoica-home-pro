import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Upload, Search, X } from "lucide-react";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import { mediaLibrary } from "@/data/mock";

export const Route = createFileRoute("/admin/media")({
  head: () => ({
    meta: [
      { title: "Media | Stoica Admin" },
      { name: "description", content: "Photo library prototype." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Media | Stoica Admin" },
      { property: "og:description", content: "Photo library prototype." },
    ],
  }),
  component: AdminMedia,
});

function AdminMedia() {
  const [selected, setSelected] = useState<number | null>(0);
  const item = selected === null ? null : mediaLibrary[selected]!;
  return (
    <AdminLayout>
      <AdminPageHeader title="Media" subtitle={`${mediaLibrary.length} photos · sample library`} actions={<AdminButton><Upload className="size-4" /> Upload photos</AdminButton>} />
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {["All", "Home", "Garden", "Connectivity", "Brand"].map((f) => (
          <button key={f} type="button" className="min-h-[40px] rounded-sm border border-border bg-surface px-4 text-[0.8rem]">{f}</button>
        ))}
        <div className="ml-auto flex min-h-[40px] items-center gap-2 rounded-sm border border-border bg-surface px-3">
          <Search className="size-3.5 text-muted-foreground" />
          <input placeholder="Search photos" className="h-9 w-44 bg-transparent text-sm outline-none" />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {mediaLibrary.map((m, i) => (
            <button key={i} type="button" onClick={() => setSelected(i)} className={`media-frame aspect-square ${selected === i ? "ring-2 ring-primary" : ""}`}>
              <img src={m.src} alt={m.name} loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>

        {item && (
          <aside className="h-fit rounded-sm border border-border p-5 lg:sticky lg:top-24">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-lg tracking-[-0.02em]">Image details</h2>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close"><X className="size-4" /></button>
            </div>
            <div className="media-frame mt-4 aspect-[4/3]"><img src={item.src} alt="" className="size-full object-cover" /></div>
            <div className="mt-4 space-y-4">
              <Field label="File name"><input className={inputClass} defaultValue={item.name} /></Field>
              <Field label="Alt text" hint="Describe the photo for screen readers."><input className={inputClass} placeholder="Neatly clipped CAT6 run along a hallway skirting" /></Field>
              <Field label="Caption"><input className={inputClass} /></Field>
              <Field label="Project"><select className={inputClass} defaultValue={item.project}><option>{item.project}</option><option>Unassigned</option></select></Field>
              <Field label="Service"><select className={inputClass} defaultValue={item.category}><option>{item.category}</option><option>Unassigned</option></select></Field>
            </div>
            <div className="mt-5 flex gap-2"><AdminButton>Save</AdminButton><AdminButton variant="outline">Delete</AdminButton></div>
          </aside>
        )}
      </div>
    </AdminLayout>
  );
}
