import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ProjectEditorForm } from "@/components/admin/ProjectEditorForm";
import { fetchAllServicesAdminFn, fetchMediaFn } from "@/lib/content";

export const Route = createFileRoute("/admin/projects/new")({
  loader: async () => {
    const [media, services] = await Promise.all([fetchMediaFn(), fetchAllServicesAdminFn()]);
    return { media, services };
  },
  head: () => ({
    meta: [
      { title: "New project | Stoica Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NewProjectEditor,
});

function NewProjectEditor() {
  const { media, services } = Route.useLoaderData();
  return (
    <AdminLayout>
      <ProjectEditorForm initial={null} media={media} services={services} />
    </AdminLayout>
  );
}
