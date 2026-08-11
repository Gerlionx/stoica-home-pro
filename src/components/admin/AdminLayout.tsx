import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard, Wrench, Images, FileText, Star, MapPin, FolderOpen, Menu as MenuIcon,
  Inbox, Building2, Search, Settings, PanelLeftClose, PanelLeft, ExternalLink, LogOut, PoundSterling, ScrollText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { fetchNewEnquiryCountFn, fetchPendingReviewCountFn } from "@/lib/content";
const MARK_LIGHT = "/stoica-mark-white.svg";

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean; badge?: string };
function useNavGroups(): { label: string; items: NavItem[] }[] {
  const { data: newEnquiries } = useQuery({
    queryKey: ["admin", "new-enquiry-count"],
    queryFn: () => fetchNewEnquiryCountFn(),
    refetchInterval: 60_000,
  });
  const { data: pendingReviews } = useQuery({
    queryKey: ["admin", "pending-review-count"],
    queryFn: () => fetchPendingReviewCountFn(),
    refetchInterval: 60_000,
  });
  return [
    {
      label: "Overview",
      items: [{ to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true }],
    },
    {
      label: "Website",
      items: [
        { to: "/admin/services", label: "Services", icon: Wrench },
        { to: "/admin/projects", label: "Projects", icon: Images },
        { to: "/admin/pages", label: "Pages", icon: FileText },
        {
          to: "/admin/reviews",
          label: "Reviews",
          icon: Star,
          ...(pendingReviews ? { badge: String(pendingReviews) } : {}),
        },
        { to: "/admin/areas", label: "Areas", icon: MapPin },
        { to: "/admin/media", label: "Media", icon: FolderOpen },
        { to: "/admin/navigation", label: "Navigation", icon: MenuIcon },
      ],
    },
    {
      label: "Business",
      items: [
        {
          to: "/admin/enquiries",
          label: "Enquiries",
          icon: Inbox,
          ...(newEnquiries ? { badge: String(newEnquiries) } : {}),
        },
        { to: "/admin/prices", label: "Prices", icon: PoundSterling },
        { to: "/admin/quotes", label: "Quotes", icon: ScrollText },
      ],
    },
    {
      label: "Settings",
      items: [
        { to: "/admin/settings", label: "Business details", icon: Building2 },
        { to: "/admin/seo", label: "SEO", icon: Search },
      ],
    },
  ];
}

export function StatusPill({ status }: { status: string }) {
  const tone =
    status === "Published" || status === "Completed" || status === "Booked"
      ? "bg-primary/10 text-primary"
      : status === "Draft" || status === "Pending" || status === "Quote needed"
        ? "bg-copper-soft text-foreground"
        : status === "New"
          ? "bg-slate-mineral/15 text-slate-mineral"
          : "bg-muted text-muted-foreground";
  return <span className={cn("inline-flex rounded-sm px-2.5 py-1 text-[0.7rem] font-medium tracking-[0.08em] uppercase", tone)}>{status}</span>;
}

export function AdminCard({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-sm border border-border bg-surface p-5">
      <p className="eyebrow">{label}</p>
      <p className="mt-3 font-display text-3xl tracking-[-0.03em]">{value}</p>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

export function AdminPageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 border-b border-border pb-6 sm:flex sm:flex-wrap sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-2xl tracking-[-0.03em]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function AdminButton({
  children,
  variant = "primary",
  onClick,
  disabled,
}: {
  children: ReactNode;
  variant?: "primary" | "outline";
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex min-h-[40px] items-center gap-2 rounded-sm px-4 text-[0.8rem] font-medium transition-colors",
        variant === "primary"
          ? "bg-primary text-primary-foreground hover:bg-stone-deep"
          : "border border-border bg-surface hover:bg-surface-2",
        disabled && "pointer-events-none opacity-50",
      )}
    >
      {children}
    </button>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="eyebrow">{label}</span>
      <div className="mt-2">{children}</div>
      {hint && <span className="mt-1.5 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "min-h-[44px] w-full rounded-sm border border-border bg-background px-3 py-2 text-[0.95rem] outline-none transition-colors focus:border-primary";

export function Toggle({
  label,
  defaultOn,
  onChange,
}: {
  label: string;
  defaultOn?: boolean;
  onChange?: (next: boolean) => void;
}) {
  const controlled = onChange !== undefined;
  const [internalOn, setInternalOn] = useState(Boolean(defaultOn));
  const on = controlled ? Boolean(defaultOn) : internalOn;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => {
        if (controlled) {
          onChange?.(!on);
        } else {
          setInternalOn((v) => !v);
        }
      }}
      className="flex min-h-[44px] w-full items-center justify-between gap-4 border-b border-border text-left text-[0.95rem] last:border-b-0"
    >
      {label}
      <span className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", on ? "bg-primary" : "bg-muted")}>
        <span className={cn("absolute top-1 size-4 rounded-full bg-background transition-all", on ? "left-6" : "left-1")} />
      </span>
    </button>
  );
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const groups = useNavGroups();
  const { data: session } = authClient.useSession();
  const accountName = session?.user?.name?.trim() || "Account";

  async function signOut() {
    await authClient.signOut();
    await navigate({ to: "/admin/login" });
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col justify-between bg-sidebar text-sidebar-foreground transition-all lg:flex",
          collapsed ? "w-[68px]" : "w-[248px]",
        )}
      >
        <div>
          <div className="flex h-[68px] items-center justify-between px-4">
            {!collapsed && (
              <Link to="/" className="inline-flex items-center gap-2.5 px-1">
                <img src={MARK_LIGHT} alt="" className="h-7 w-auto object-contain" aria-hidden />
                <span className="font-display text-[0.95rem] tracking-[-0.02em] uppercase">Stoica</span>
              </Link>
            )}
            {collapsed && (
              <img src={MARK_LIGHT} alt="" className="mx-auto h-7 w-auto object-contain" aria-hidden />
            )}
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="grid size-9 place-items-center rounded-sm hover:bg-sidebar-accent"
            >
              {collapsed ? <PanelLeft className="size-4" /> : <PanelLeftClose className="size-4" />}
            </button>
          </div>

          <nav className="mt-2 px-2">
            {groups.map((g) => (
              <div key={g.label} className="mb-5">
                {!collapsed && (
                  <p className="px-3 pb-2 text-[0.65rem] tracking-[0.18em] text-sidebar-foreground/40 uppercase">{g.label}</p>
                )}
                <ul className="space-y-0.5">
                  {g.items.map((item) => {
                    const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
                    return (
                      <li key={item.to}>
                        <Link
                          to={item.to as never}
                          title={item.label}
                          className={cn(
                            "flex min-h-[40px] items-center gap-3 rounded-sm px-3 text-[0.9rem] transition-colors",
                            active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60",
                          )}
                        >
                          <item.icon className="size-4 shrink-0" />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                          {!collapsed && item.badge && (
                            <span className="ml-auto rounded-sm bg-sidebar-primary px-1.5 py-0.5 text-[0.65rem] text-sidebar-primary-foreground">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="border-t border-sidebar-border p-3">
          <Link
            to="/"
            className="flex min-h-[40px] items-center gap-3 rounded-sm px-3 text-[0.85rem] text-sidebar-foreground/70 hover:bg-sidebar-accent"
          >
            <ExternalLink className="size-4 shrink-0" />
            {!collapsed && "View website"}
          </Link>
          <Link
            to="/admin/account"
            title="Account settings"
            className={cn(
              "mt-2 flex min-h-[40px] items-center gap-3 rounded-sm px-3 py-2 text-sidebar-foreground/90 hover:bg-sidebar-accent",
              pathname.startsWith("/admin/account") && "bg-sidebar-accent text-sidebar-accent-foreground",
            )}
          >
            <img src={MARK_LIGHT} alt="" className="size-8 shrink-0 object-contain" aria-hidden />
            {!collapsed && (
              <span className="min-w-0 text-left">
                <span className="block truncate text-[0.85rem]">{accountName}</span>
                <span className="block truncate text-[0.7rem] text-sidebar-foreground/50">Change password</span>
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="mt-1 flex min-h-[40px] w-full items-center gap-3 rounded-sm px-3 text-[0.85rem] text-sidebar-foreground/70 hover:bg-sidebar-accent"
          >
            <LogOut className="size-4 shrink-0" />
            {!collapsed && "Sign out"}
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[68px] items-center gap-4 border-b border-border bg-background/95 px-5 backdrop-blur md:px-8">
          <span className="font-display text-[0.95rem] tracking-[-0.02em] uppercase lg:hidden">Stoica admin</span>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-sm border border-border bg-surface px-3 md:flex">
              <Search className="size-3.5 text-muted-foreground" />
              <input placeholder="Search" className="h-9 w-40 bg-transparent text-sm outline-none" />
            </div>
            <Link to="/" className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border px-3 text-[0.8rem]">
              <ExternalLink className="size-3.5" /> View site
            </Link>
          </div>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-border bg-surface px-4 py-2 lg:hidden">
          {groups.flatMap((g) => g.items).map((i) => (
            <Link key={i.to} to={i.to as never} className="min-h-[40px] shrink-0 rounded-sm px-3 py-2 text-[0.8rem] whitespace-nowrap">
              {i.label}
            </Link>
          ))}
        </nav>

        <main className="px-5 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}
