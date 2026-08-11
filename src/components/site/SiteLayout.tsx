import { Link, useLoaderData, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X, Phone, ArrowUpRight, ChevronDown } from "lucide-react";
import { business as fallbackBusiness } from "@/data/mock";
import { cn } from "@/lib/utils";

/** Business contact details + published services, sourced from the root loader (DB-backed). */
function useSiteChrome() {
  const { business, services, siteSettings } = useLoaderData({ from: "__root__" });
  const navigation =
    siteSettings?.navigationJson && siteSettings.navigationJson.length > 0
      ? siteSettings.navigationJson
      : [
          { label: "Services", to: "/services" },
          { label: "Our Work", to: "/projects" },
          { label: "About", to: "/about" },
          { label: "Areas We Cover", to: "/areas" },
          { label: "Contact", to: "/contact" },
        ];
  return {
    business: business
      ? {
          phone: business.phone,
          phoneLabel: business.phoneLabel,
          email: business.email,
          area: business.areaSummary,
          name: business.name,
          domain: business.domain,
          addressLine1: business.addressLine1 ?? fallbackBusiness.addressLine1,
          addressCity: business.addressCity ?? fallbackBusiness.addressCity,
          addressPostcode: business.addressPostcode ?? fallbackBusiness.addressPostcode,
          addressCountry: business.addressCountry ?? fallbackBusiness.addressCountry,
        }
      : {
          phone: fallbackBusiness.phone,
          phoneLabel: fallbackBusiness.phoneLabel,
          email: fallbackBusiness.email,
          area: fallbackBusiness.area,
          name: fallbackBusiness.name,
          domain: fallbackBusiness.domain,
          addressLine1: fallbackBusiness.addressLine1,
          addressCity: fallbackBusiness.addressCity,
          addressPostcode: fallbackBusiness.addressPostcode,
          addressCountry: fallbackBusiness.addressCountry,
        },
    services,
    navigation,
  };
}

const MARK_INK = "/stoica-mark.svg";
const MARK_LIGHT = "/stoica-mark-white.svg";

export function Wordmark({ tone = "ink" }: { tone?: "ink" | "light" }) {
  return (
    <Link
      to="/"
      className="group inline-flex min-w-0 items-center gap-2 leading-none sm:gap-2.5"
      aria-label="Stoica Home Services — home"
    >
      <img
        src={tone === "light" ? MARK_LIGHT : MARK_INK}
        alt=""
        width={29}
        height={36}
        className="h-8 w-[26px] shrink-0 object-contain object-left sm:h-9 sm:w-[29px]"
        decoding="async"
        aria-hidden
      />
      <span className="inline-flex min-w-0 flex-col justify-center gap-0.5">
        <span
          className={cn(
            "font-display text-[1rem] font-medium tracking-[-0.03em] uppercase sm:text-[1.05rem]",
            tone === "light" ? "text-primary-foreground" : "text-foreground",
          )}
        >
          Stoica
        </span>
        <span
          className={cn(
            "text-[0.55rem] tracking-[0.22em] uppercase sm:text-[0.6rem] sm:tracking-[0.28em]",
            tone === "light" ? "text-primary-foreground/60" : "text-muted-foreground",
          )}
        >
          Home Services
        </span>
      </span>
    </Link>
  );
}

const families = [
  { name: "Home" },
  { name: "Garden & Outdoor" },
  { name: "Connectivity" },
] as const;

function familyOf(name: string) {
  if (name.startsWith("Garden")) return "Garden";
  return name;
}

function MegaMenu({ services }: { services: ReturnType<typeof useSiteChrome>["services"] }) {
  return (
    <div
      className="invisible absolute top-full left-1/2 z-50 w-[min(38rem,calc(100vw-2rem))] -translate-x-1/2 pt-2 opacity-0 transition-[opacity,visibility] duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
      role="menu"
      aria-label="Services"
    >
      <div className="overflow-hidden rounded-sm border border-border bg-surface shadow-[0_18px_48px_-16px_rgba(34,42,34,0.28)] ring-1 ring-black/4">
        <div className="grid grid-cols-3 divide-x divide-border">
          {families.map((f) => (
            <div key={f.name} className="px-4 py-4">
              <p className="eyebrow">{f.name}</p>
              <ul className="mt-3 space-y-0.5">
                {services
                  .filter((s) => s.family === familyOf(f.name))
                  .map((s) => (
                    <li key={s.slug}>
                      <Link
                        to="/services/$slug"
                        params={{ slug: s.slug }}
                        role="menuitem"
                        className="group/item flex items-start gap-2 rounded-sm px-2 py-2 text-[0.9rem] leading-snug text-foreground transition-colors hover:bg-surface-2"
                      >
                        <span className="min-w-0 flex-1">{s.title}</span>
                        <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/item:opacity-100" />
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-border bg-surface-2/70 px-5 py-3">
          <Link
            to="/services"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            View all services
          </Link>
          <Link
            to="/quote"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-stone-deep"
          >
            Request a quote
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

const navLinks = [
  { to: "/projects", label: "Our Work" },
  { to: "/about", label: "About" },
  { to: "/areas", label: "Areas We Cover" },
  { to: "/contact", label: "Contact" },
] as const;

function isServicesNavItem(item: { label: string; to: string }) {
  return item.to === "/services" || item.label.toLowerCase() === "services";
}

function Header({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const { business, services, navigation } = useSiteChrome();
  const mainNav = navigation.length
    ? navigation
    : [{ label: "Services", to: "/services" }, ...navLinks.map((l) => ({ label: l.label, to: l.to }))];
  const moreLinks = mainNav.filter((item) => !isServicesNavItem(item));
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/92 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md">
      <div className="shell flex h-[64px] items-center justify-between gap-3 sm:h-[72px] sm:gap-6">
        <Wordmark />

        <nav className="hidden items-center gap-1 lg:flex">
          {mainNav.map((item) =>
            isServicesNavItem(item) ? (
              <div key={`${item.to}-${item.label}`} className="group relative">
                <Link
                  to="/services"
                  className="inline-flex h-[72px] items-center gap-1.5 px-3 text-[0.95rem] transition-colors hover:text-primary group-hover:text-primary"
                  activeProps={{ className: "text-primary" }}
                >
                  {item.label}
                  <ChevronDown
                    className="size-3.5 text-muted-foreground transition-transform duration-150 group-hover:rotate-180 group-hover:text-primary group-focus-within:rotate-180"
                    aria-hidden
                  />
                </Link>
                <MegaMenu services={services} />
              </div>
            ) : (
              <Link
                key={`${item.to}-${item.label}`}
                to={item.to}
                className="inline-flex h-[72px] items-center px-3 text-[0.95rem] transition-colors hover:text-primary"
                activeProps={{ className: "text-primary" }}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <a
            href={`tel:${business.phone.replace(/\s/g, "")}`}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <Phone className="size-3.5" />
            {business.phoneLabel}
          </a>
          <Link
            to="/quote"
            className="inline-flex h-11 items-center rounded-sm bg-primary px-5 text-[0.8rem] font-medium tracking-[0.12em] text-primary-foreground uppercase transition-colors hover:bg-stone-deep"
          >
            Request a quote
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen(!open)}
          className="grid size-11 shrink-0 place-items-center rounded-sm border border-border lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="flex max-h-[calc(100dvh-64px-env(safe-area-inset-top,0px))] flex-col border-t border-border bg-surface lg:hidden sm:max-h-[calc(100dvh-72px-env(safe-area-inset-top,0px))]"
        >
          <div className="shell flex-1 overflow-y-auto overscroll-contain py-5 pb-6">
            <p className="eyebrow">Services</p>
            <div className="mt-3 divide-y divide-border">
              {services.map((s) => (
                <Link
                  key={s.slug}
                  to="/services/$slug"
                  params={{ slug: s.slug }}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[52px] items-center justify-between gap-3 py-3 text-[1.05rem]"
                >
                  <span className="min-w-0">{s.title}</span>
                  <span className="eyebrow shrink-0">{s.family}</span>
                </Link>
              ))}
            </div>
            <p className="eyebrow mt-8">More</p>
            <div className="mt-3 divide-y divide-border">
              <Link
                to="/services"
                onClick={() => setOpen(false)}
                className="flex min-h-[52px] items-center py-3 text-[1.05rem]"
              >
                All services
              </Link>
              {moreLinks.map((l) => (
                <Link
                  key={`${l.to}-${l.label}`}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[52px] items-center py-3 text-[1.05rem]"
                >
                  {l.label}
                </Link>
              ))}
              <Link
                to="/reviews"
                onClick={() => setOpen(false)}
                className="flex min-h-[52px] items-center py-3 text-[1.05rem]"
              >
                Customer reviews
              </Link>
              <Link
                to="/faq"
                onClick={() => setOpen(false)}
                className="flex min-h-[52px] items-center py-3 text-[1.05rem]"
              >
                FAQ
              </Link>
            </div>
          </div>
          <div className="grid shrink-0 grid-cols-2 border-t border-border bg-background">
            <a
              href={`tel:${business.phone.replace(/\s/g, "")}`}
              className="flex min-h-[56px] items-center justify-center gap-2 border-r border-border text-[0.8rem] font-medium tracking-[0.12em] uppercase"
            >
              <Phone className="size-4" /> Call
            </a>
            <Link
              to="/quote"
              onClick={() => setOpen(false)}
              className="flex min-h-[56px] items-center justify-center bg-primary text-[0.8rem] font-medium tracking-[0.12em] text-primary-foreground uppercase"
            >
              Request a quote
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

function MobileBar({ hidden }: { hidden?: boolean }) {
  const { business } = useSiteChrome();
  if (hidden) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur lg:hidden">
      <a
        href={`tel:${business.phone.replace(/\s/g, "")}`}
        className="flex min-h-[56px] items-center justify-center gap-2 border-r border-border text-[0.8rem] font-medium tracking-[0.12em] uppercase"
      >
        <Phone className="size-4" /> Call
      </a>
      <Link
        to="/quote"
        className="flex min-h-[56px] items-center justify-center bg-primary text-[0.8rem] font-medium tracking-[0.12em] text-primary-foreground uppercase"
      >
        Request a quote
      </Link>
    </div>
  );
}

function Footer() {
  const { business, services } = useSiteChrome();
  return (
    <footer className="mt-16 bg-stone-deep text-primary-foreground sm:mt-24">
      <div className="shell py-14 md:py-20">
        <div className="grid gap-12 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="sm:col-span-2 md:col-span-1">
            <Wordmark tone="light" />
            <p className="mt-5 max-w-[28ch] text-sm text-primary-foreground/70">
              Home. Garden. Connectivity. Practical work around Aberdeen, by one person who does it properly.
            </p>
            <div className="mt-6 space-y-1 text-sm text-primary-foreground/70">
              {business.addressLine1 && (
                <p>
                  {business.addressLine1}
                  <br />
                  {[business.addressCity, business.addressPostcode].filter(Boolean).join(", ")}
                </p>
              )}
              <p>{business.area}</p>
              <p>
                <a href={`tel:${business.phone.replace(/\s/g, "")}`} className="hover:text-primary-foreground">
                  {business.phoneLabel}
                </a>
              </p>
              <p>
                <a href={`mailto:${business.email}`} className="hover:text-primary-foreground">
                  {business.email}
                </a>
              </p>
            </div>
          </div>

          <div>
            <p className="eyebrow text-primary-foreground/50">Services</p>
            <ul className="mt-4 space-y-2 text-sm text-primary-foreground/80">
              {services.slice(0, 7).map((s) => (
                <li key={s.slug}>
                  <Link to="/services/$slug" params={{ slug: s.slug }} className="hover:text-primary-foreground">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow text-primary-foreground/50">Company</p>
            <ul className="mt-4 space-y-2 text-sm text-primary-foreground/80">
              <li>
                <Link to="/projects" className="hover:text-primary-foreground">
                  Projects
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary-foreground">
                  About
                </Link>
              </li>
              <li>
                <Link to="/areas" className="hover:text-primary-foreground">
                  Areas we cover
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-primary-foreground">
                  Reviews
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary-foreground">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-primary-foreground">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/quote" className="hover:text-primary-foreground">
                  Request a quote
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-primary-foreground/50">Legal</p>
            <ul className="mt-4 space-y-2 text-sm text-primary-foreground/80">
              <li>
                <Link to="/privacy" className="hover:text-primary-foreground">
                  Privacy
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="hover:text-primary-foreground">
                  Cookies
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-primary-foreground">
                  Terms
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-primary-foreground/15 pt-6 text-xs text-primary-foreground/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {business.name} · {business.domain}
          </p>
          <div className="flex items-center gap-5">
            <span>Owner-operated · Aberdeen</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header open={menuOpen} setOpen={setMenuOpen} />
      <main className="flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] lg:pb-0">{children}</main>
      <Footer />
      <MobileBar hidden={menuOpen} />
    </div>
  );
}
