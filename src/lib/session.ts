import { createServerFn } from "@tanstack/react-start";

export const getSessionFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getRequestHeaders } = await import("@tanstack/react-start/server");
  const { auth } = await import("@/lib/auth");
  const headers = getRequestHeaders();
  return auth.api.getSession({ headers });
});
