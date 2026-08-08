import { createFileRoute, Link } from "@tanstack/react-router";
import { GripVertical } from "lucide-react";
import { AdminButton, AdminLayout, AdminPageHeader, Field, Toggle, inputClass } from "@/components/admin/AdminLayout";
import { mediaLibrary, projects, services } from "@/data/mock";

export const Route = createFileRoute("/admin/projects/$slug")({
  head: () => ({
    meta: [
      { title: "Edit project | Stoica Admin" },
      { name: "description", content: "Edit a project case study." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Edit project | Stoica Admin" },
      { property: "og:description", content: "Edit a project case study." },
    ],
  }),
  component: ProjectEditor,
});

const isNew = false;

function ProjectEditor() {
  const project = projects[0]!;
  return (
    <AdminLayout>
      <AdminPageHeader
        title={isNew ? "New project" : project.title}
        subtitle={isNew ? "Add a completed job as a case study." : "Editing a published case study."}
        actions={<><AdminButton variant="outline">Save draft</AdminButton><AdminButton variant="outline">Preview</AdminButton><AdminButton>Publish</AdminButton></>}
      />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="space-y-5 rounded-sm border border-border p-5">
            <Field label="Title"><input className={inputClass} defaultValue={isNew ? "" : project.title} /></Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Location"><input className={inputClass} defaultValue={isNew ? "" : project.location} /></Field>
              <Field label="Project date"><input className={inputClass} defaultValue={isNew ? "" : project.date} /></Field>
            </div>
            <Field label="Category">
              <select className={inputClass} defaultValue={isNew ? "Home" : project.category}><option>Home</option><option>Garden</option><option>Connectivity</option></select>
            </Field>
            <Field label="Summary"><textarea rows={3} className={`${inputClass} resize-none`} defaultValue={isNew ? "" : project.outcome} /></Field>
            <Field label="The problem"><textarea rows={4} className={`${inputClass} resize-none`} /></Field>
            <Field label="What we did"><textarea rows={4} className={`${inputClass} resize-none`} /></Field>
            <Field label="The result"><textarea rows={3} className={`${inputClass} resize-none`} /></Field>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Gallery</h2>
            <p className="mt-1 text-sm text-muted-foreground">Drag to reorder. The first image is used as the cover.</p>
            <ul className="mt-4 space-y-2">
              {mediaLibrary.slice(0, 4).map((m, i) => (
                <li key={m.name} className="flex items-center gap-3 rounded-sm border border-border p-2">
                  <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground" />
                  <img src={m.src} alt="" loading="lazy" className="size-12 shrink-0 rounded-sm object-cover" />
                  <span className="min-w-0 flex-1 truncate text-sm">{m.name}</span>
                  {i === 0 && <span className="rounded-sm bg-copper-soft px-2 py-1 text-[0.65rem] tracking-[0.1em] uppercase">Cover</span>}
                  <button type="button" className="text-sm text-muted-foreground">Remove</button>
                </li>
              ))}
            </ul>
            <div className="mt-3"><AdminButton variant="outline">Add from media library</AdminButton></div>
          </section>

          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Testimonial</h2>
            <div className="mt-4 space-y-4">
              <Field label="Quote"><textarea rows={3} className={`${inputClass} resize-none`} placeholder="Sample review text" /></Field>
              <Field label="Attribution"><input className={inputClass} placeholder="Sample Customer, Cults" /></Field>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Publishing</h2>
            <Field label="Status"><select className={inputClass}><option>Draft</option><option>Published</option></select></Field>
            <div className="mt-4"><Toggle label="Featured on homepage" defaultOn /></div>
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">Services involved</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {services.slice(4, 7).map((s) => (
                <li key={s.slug} className="flex items-center justify-between rounded-sm border border-border px-3 py-2"><span className="truncate">{s.title}</span><span className="text-muted-foreground">×</span></li>
              ))}
            </ul>
          </section>
          <section className="rounded-sm border border-border p-5">
            <h2 className="font-display text-lg tracking-[-0.02em]">SEO</h2>
            <div className="mt-4 space-y-4">
              <Field label="Page title"><input className={inputClass} /></Field>
              <Field label="Meta description"><textarea rows={2} className={`${inputClass} resize-none`} /></Field>
            </div>
          </section>
          <Link to="/admin/projects" className="block text-center text-sm underline underline-offset-4">Back to projects</Link>
        </aside>
      </div>
    </AdminLayout>
  );
}
