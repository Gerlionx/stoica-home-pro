/**
 * Server-only helper for gating admin server functions and API routes behind a
 * signed-in Better Auth session with an admin-capable role.
 */
export async function requireAdminSession() {
  const { getRequestHeaders } = await import("@tanstack/react-start/server");
  const { auth } = await import("@/lib/auth");
  const headers = getRequestHeaders();
  const session = await auth.api.getSession({ headers });
  if (!session?.user) {
    throw new Error("UNAUTHORIZED");
  }
  const role = (session.user as { role?: string | null }).role;
  if (role !== "owner" && role !== "admin") {
    throw new Error("FORBIDDEN");
  }
  return session;
}
