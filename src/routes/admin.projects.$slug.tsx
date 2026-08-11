import { createFileRoute, notFound } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ProjectEditorForm } from "@/components/admin/ProjectEditorForm";
import { fetchAllServicesAdminFn, fetchMediaFn, fetchProjectAdminBySlugFn } from "@/lib/content";

export const Route = createFileRoute("/admin/projects/$slug")({
  loader: async ({ params }) => {
    const project = await fetchProjectAdminBySlugFn({ data: params.slug });
    if (!project) throw notFound();
    const [media, services] = await Promise.all([fetchMediaFn(), fetchAllServicesAdminFn()]);
    return { project, media, services };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `Edit ${loaderData.project.title} | Stoica Admin` : "Edit project | Stoica Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  notFoundComponent: () => (
    <AdminLayout>
      <p className="text-muted-foreground">That project couldn't be found.</p>
    </AdminLayout>
  ),
  component: ProjectEditor,
});

function ProjectEditor() {
  const { project, media, services } = Route.useLoaderData();
  return (
    <AdminLayout>
      <ProjectEditorForm initial={project} media={media} services={services} />
    </AdminLayout>
  );
}
