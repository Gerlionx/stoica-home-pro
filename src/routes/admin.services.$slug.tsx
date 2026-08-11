import { createFileRoute, notFound } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ServiceEditorForm } from "@/components/admin/ServiceEditorForm";
import { fetchAllProjectsAdminFn, fetchAllServicesAdminFn, fetchMediaFn, fetchServiceAdminBySlugFn } from "@/lib/content";

export const Route = createFileRoute("/admin/services/$slug")({
  loader: async ({ params }) => {
    const service = await fetchServiceAdminBySlugFn({ data: params.slug });
    if (!service) throw notFound();
    const [media, allServices, allProjects] = await Promise.all([
      fetchMediaFn(),
      fetchAllServicesAdminFn(),
      fetchAllProjectsAdminFn(),
    ]);
    return { service, media, allServices, allProjects };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `Edit ${loaderData.service.title} | Stoica Admin` : "Edit service | Stoica Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  notFoundComponent: () => (
    <AdminLayout>
      <p className="text-muted-foreground">That service couldn't be found.</p>
    </AdminLayout>
  ),
  component: ServiceEditor,
});

function ServiceEditor() {
  const { service, media, allServices, allProjects } = Route.useLoaderData();
  return (
    <AdminLayout>
      <ServiceEditorForm
        initial={service}
        media={media}
        otherServices={allServices.filter((s) => s.slug !== service.slug)}
        usedInProjects={allProjects.filter((p) => p.servicesUsed.includes(service.slug)).map((p) => ({ slug: p.slug, title: p.title }))}
      />
    </AdminLayout>
  );
}
