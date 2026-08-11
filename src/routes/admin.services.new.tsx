import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ServiceEditorForm } from "@/components/admin/ServiceEditorForm";
import { fetchAllServicesAdminFn, fetchMediaFn } from "@/lib/content";

export const Route = createFileRoute("/admin/services/new")({
  loader: async () => {
    const [media, allServices] = await Promise.all([fetchMediaFn(), fetchAllServicesAdminFn()]);
    return { media, allServices };
  },
  head: () => ({
    meta: [
      { title: "New service | Stoica Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NewServiceEditor,
});

function NewServiceEditor() {
  const { media, allServices } = Route.useLoaderData();
  return (
    <AdminLayout>
      <ServiceEditorForm initial={null} media={media} otherServices={allServices} usedInProjects={[]} />
    </AdminLayout>
  );
}
