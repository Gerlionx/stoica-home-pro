import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";
import { getSessionFn } from "@/lib/session";

export const Route = createFileRoute("/admin")({
  beforeLoad: async ({ location }) => {
    if (location.pathname === "/admin/login") {
      return;
    }
    const session = await getSessionFn();
    if (!session?.user) {
      throw redirect({
        to: "/admin/login",
        search: {
          redirect: location.href,
        },
      });
    }
    return { session };
  },
  component: AdminShell,
});

function AdminShell() {
  return <Outlet />;
}
