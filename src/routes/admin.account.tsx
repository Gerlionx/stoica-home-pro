import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminLayout, AdminPageHeader, Field, inputClass } from "@/components/admin/AdminLayout";
import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/admin/account")({
  head: () => ({
    meta: [
      { title: "Account | Stoica Admin" },
      { name: "description", content: "Change your admin password." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminAccountPage,
});

function AdminAccountPage() {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pending, setPending] = useState(false);

  async function savePassword() {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Fill in all password fields.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }
    setPending(true);
    const result = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: true,
    });
    setPending(false);
    if (result.error) {
      toast.error(result.error.message ?? "Could not change password.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    toast.success("Password updated. Other sessions have been signed out.");
  }

  return (
    <AdminLayout>
      <AdminPageHeader
        title="Account"
        subtitle="Your sign-in details. Change your password whenever you need to."
      />

      <section className="mt-8 max-w-lg rounded-sm border border-border bg-surface p-6">
        <h2 className="font-display text-lg tracking-[-0.02em]">Signed in as</h2>
        <p className="mt-2 text-sm">{user?.name ?? "—"}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{user?.email ?? "—"}</p>
      </section>

      <section className="mt-6 max-w-lg space-y-5 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-display text-lg tracking-[-0.02em]">Change password</h2>
        <Field label="Current password">
          <input
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="New password" hint="At least 8 characters.">
          <input
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Confirm new password">
          <input
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass}
          />
        </Field>
        <AdminButton disabled={pending} onClick={() => void savePassword()}>
          {pending ? "Saving…" : "Update password"}
        </AdminButton>
      </section>
    </AdminLayout>
  );
}
