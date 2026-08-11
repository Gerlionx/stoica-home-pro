import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { getSessionFn } from "@/lib/session";
import { Field, inputClass } from "@/components/admin/AdminLayout";
import { cn } from "@/lib/utils";

type LoginSearch = {
  redirect?: string | undefined;
};

export const Route = createFileRoute("/admin/login")({
  validateSearch: (search: Record<string, unknown>): LoginSearch => {
    const value = search["redirect"];
    return typeof value === "string" ? { redirect: value } : {};
  },
  beforeLoad: async () => {
    const session = await getSessionFn();
    if (session?.user) {
      throw redirect({ to: "/admin" });
    }
  },
  head: () => ({
    meta: [
      { title: "Admin sign in | Stoica Home Services" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const result = await authClient.signIn.email({
      email,
      password,
    });
    setPending(false);
    if (result.error) {
      setError(result.error.message ?? "Sign in failed");
      return;
    }
    // Only allow same-origin relative admin paths — never open redirects.
    const redirectTo = search.redirect;
    const safeRedirect =
      typeof redirectTo === "string" &&
      redirectTo.startsWith("/admin") &&
      !redirectTo.startsWith("//") &&
      !redirectTo.includes("://")
        ? redirectTo
        : "/admin";
    if (safeRedirect !== "/admin") {
      window.location.assign(safeRedirect);
      return;
    }
    await navigate({ to: "/admin" });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-sm border border-border bg-surface p-8 shadow-sm">
        <div className="inline-flex items-center gap-2.5">
          <img
            src="/stoica-mark.svg"
            alt=""
            width={29}
            height={36}
            className="h-9 w-[29px] object-contain"
            aria-hidden
          />
          <span className="inline-flex flex-col gap-0.5">
            <span className="font-display text-[1.05rem] font-medium tracking-[-0.03em] uppercase">
              Stoica
            </span>
            <span className="text-[0.6rem] tracking-[0.28em] text-muted-foreground uppercase">
              Home Services
            </span>
          </span>
        </div>
        <h1 className="mt-6 font-display text-3xl tracking-[-0.03em]">Admin sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to manage services, projects and enquiries.
        </p>

        <form className="mt-8 space-y-5" onSubmit={onSubmit}>
          <Field label="Email">
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </Field>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={pending}
            className={cn(
              "inline-flex min-h-[48px] w-full items-center justify-center rounded-sm bg-primary px-4 text-[0.8rem] font-medium tracking-[0.12em] text-primary-foreground uppercase transition-colors hover:bg-stone-deep disabled:opacity-60",
            )}
          >
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
