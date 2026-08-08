import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X, Phone, ArrowUpRight } from "lucide-react";
import { business, services } from "@/data/mock";
import { cn } from "@/lib/utils";

export function Wordmark({ tone = "ink" }: { tone?: "ink" | "light" }) {
  return (
    <Link to="/" className="group inline-flex flex-col leading-none">
      <span
        className={cn(
          "font-display text-[1.05rem] font-medium tracking-[-0.03em] uppercase",
          tone === "light" ? "text-primary-foreground" : "text-foreground",
        )}
      >
        Stoica
      </span>
      <span
        className={cn(
          "text-[0.6rem] tracking-[0.28em] uppercase",
          tone === "light" ? "text-primary-foreground/60" : "text-muted-foreground",
        )}
      >
        Home Services
      </span>
    </Link>
  );
}

const families = [
  { name: "Home", copy: "Repairs, painting, mounting and everyday maintenance." },
  { name: "Garden & Outdoor", copy: "Outdoor assembly, upkeep and practical garden jobs." },
  { name: "Connectivity", copy: "Wi-Fi, Ethernet and internet beyond the house." },
] as const;

function familyOf(name: string) {
  if (name.startsWith("Garden")) return "Garden";
  return name;
}

function MegaMenu() {
  return (
    <div className="absolute top-full left-0 z-50 hidden w-screen border-t border-border bg-surface group-hover:block group-focus-within:block">
      <div className="shell grid grid-cols-3 gap-10 py-10">
        {families.map((f) => (
          <div key={f.name}>
            <p className="eyebrow">{f.name}</p>
            <p className="mt-2 max-w-[24ch] text-sm text-muted-foreground">{f.copy}</p>
            <ul className="mt-5 space-y-1">
              {services
                .filter((s) => s.family === familyOf(f.name))
                .map((s) => (
                  <li key={s.slug}>
                    <Link
                      to="/services/$slug"
                      params={{ slug: s.slug }}
                      className="-mx-2 flex items-center justify-between rounded-sm px-2 py-2 text-[0.95rem] transition-colors hover:bg-surface-2"
                    >
                      {s.title}
                      <ArrowUpRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="rule-line">
        <div className="shell flex items-center justify-between py-4 text-sm">
          <span className="text-muted-foreground">
            Not sure what the job is called? That's fine — describe the problem.
          </span>
          <Link to="/quote" className="font-medium underline underline-offset-4">
            Request a quote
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

function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/92 backdrop-blur-md">
      <div className="shell flex h-[72px] items-center justify-between gap-6">
        <Wordmark />

        <nav className="hidden items-center gap-1 lg:flex">
          <div className="group relative">
            <Link
              to="/services"
              className="inline-flex h-[72px] items-center px-3 text-[0.95rem] transition-colors hover:text-primary"
              activeProps={{ className: "text-primary" }}
            >
              Services
            </Link>
            <MegaMenu />
          </div>
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="inline-flex h-[72px] items-center px-3 text-[0.95rem] transition-colors hover:text-primary"
              activeProps={{ className: "text-primary" }}
            >
              {l.label}
            </Link>
          ))}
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
          onClick={() => setOpen((v) => !v)}
          className="grid size-11 place-items-center rounded-sm border border-border lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-surface lg:hidden">
          <div className="shell py-6">
            <p className="eyebrow">Services</p>
            <div className="mt-3 divide-y divide-border">
              {services.map((s) => (
                <Link
                  key={s.slug}
                  to="/services/$slug"
                  params={{ slug: s.slug }}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[52px] items-center justify-between py-3 text-[1.05rem]"
                >
                  {s.title}
                  <span className="eyebrow">{s.family}</span>
                </Link>
              ))}
            </div>
            <p className="eyebrow mt-8">More</p>
            <div className="mt-3 divide-y divide-border">
              <Link to="/services" onClick={() => setOpen(false)} className="flex min-h-[52px] items-center py-3 text-[1.05rem]">
                All services
              </Link>
              {navLinks.map((l) => (
                <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="flex min-h-[52px] items-center py-3 text-[1.05rem]">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function MobileBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-border bg-surface/95 backdrop-blur lg:hidden">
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
  return (
    <footer className="mt-24 bg-stone-deep text-primary-foreground">
      <div className="shell py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark tone="light" />
            <p className="mt-5 max-w-[28ch] text-sm text-primary-foreground/70">
              Home. Garden. Connectivity. Practical work around Aberdeen, by one person who does it properly.
            </p>
            <div className="mt-6 space-y-1 text-sm text-primary-foreground/70">
              <p>{business.area}</p>
              <p>{business.phoneLabel}</p>
              <p>{business.email}</p>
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
              <li><Link to="/projects" className="hover:text-primary-foreground">Projects</Link></li>
              <li><Link to="/about" className="hover:text-primary-foreground">About</Link></li>
              <li><Link to="/areas" className="hover:text-primary-foreground">Areas we cover</Link></li>
              <li><Link to="/contact" className="hover:text-primary-foreground">Contact</Link></li>
              <li><Link to="/faq" className="hover:text-primary-foreground">FAQ</Link></li>
              <li><Link to="/quote" className="hover:text-primary-foreground">Request a quote</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-primary-foreground/50">Legal</p>
            <ul className="mt-4 space-y-2 text-sm text-primary-foreground/80">
              <li><Link to="/privacy" className="hover:text-primary-foreground">Privacy</Link></li>
              <li><Link to="/cookies" className="hover:text-primary-foreground">Cookies</Link></li>
              <li><Link to="/terms" className="hover:text-primary-foreground">Terms</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-primary-foreground/15 pt-6 text-xs text-primary-foreground/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {business.name} · {business.domain}</p>
          <div className="flex items-center gap-5">
            <span>Owner-operated · Aberdeen</span>
            <Link to="/admin" className="text-primary-foreground/35 hover:text-primary-foreground/70">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 pb-14 lg:pb-0">{children}</main>
      <Footer />
      <MobileBar />
    </div>
  );
}
