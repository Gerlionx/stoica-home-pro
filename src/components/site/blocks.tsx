import { Link, useLoaderData } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { ArrowRight, Plus, Minus, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { business as fallbackBusiness, processSteps, trustPoints, type Project } from "@/data/mock";

export function Section({
  children,
  className,
  tone = "default",
}: {
  children: ReactNode;
  className?: string;
  tone?: "default" | "surface" | "deep";
}) {
  return (
    <section
      className={cn(
        "py-14 sm:py-16 md:py-24",
        tone === "surface" && "bg-surface-2",
        tone === "deep" && "bg-stone-deep text-primary-foreground",
        className,
      )}
    >
      <div className="shell">{children}</div>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  intro,
  action,
  light,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: string;
  action?: ReactNode;
  light?: boolean;
}) {
  return (
    <div className="grid gap-6 border-t border-border pt-8 md:grid-cols-[1fr_auto] md:items-end">
      <div>
        {eyebrow && <p className={cn("eyebrow", light && "text-primary-foreground/50")}>{eyebrow}</p>}
        <h2 className="display-lg mt-4 max-w-[18ch]">{title}</h2>
        {intro && (
          <p className={cn("mt-5 max-w-[52ch] text-[1.05rem] leading-relaxed", light ? "text-primary-foreground/70" : "text-muted-foreground")}>
            {intro}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function ButtonLink({
  to,
  children,
  variant = "primary",
  params,
  hash,
  className,
}: {
  to: string;
  children: ReactNode;
  variant?: "primary" | "outline" | "light" | "ghost";
  params?: Record<string, string>;
  hash?: string;
  className?: string;
}) {
  const base =
    "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm px-6 text-[0.8rem] font-medium tracking-[0.12em] uppercase transition-colors";
  const styles = {
    primary: "bg-primary text-primary-foreground hover:bg-stone-deep",
    outline: "border border-foreground/25 text-foreground hover:border-foreground hover:bg-foreground/5",
    light: "bg-background text-foreground hover:bg-copper-soft",
    ghost: "text-foreground hover:text-primary px-0",
  }[variant];
  return (
    <Link
      to={to as never}
      params={(params ?? {}) as never}
      hash={hash}
      className={cn(base, styles, className)}
    >
      {children}
      <ArrowRight className="size-3.5" />
    </Link>
  );
}


export function PageHero({
  eyebrow,
  title,
  intro,
  image,
  crumbs,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: string;
  image?: string;
  crumbs?: { label: string; to?: string }[];
}) {
  return (
    <div className="border-b border-border">
      <div className="shell pt-10 pb-14 md:pt-14 md:pb-20">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-10 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex items-center gap-2">
                <span aria-hidden>/</span>
                {c.to ? (
                  <Link to={c.to} className="hover:text-foreground">{c.label}</Link>
                ) : (
                  <span className="text-foreground">{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="display-xl mt-5 max-w-[14ch]">{title}</h1>
          </div>
          <p className="max-w-[46ch] text-[1.05rem] leading-relaxed text-muted-foreground lg:pb-3">{intro}</p>
        </div>
        {image && (
          <div className="media-frame-fit mt-12">
            <img src={image} alt="" loading="lazy" className="media-frame-fit-img" />
          </div>
        )}
      </div>
    </div>
  );
}

export function ProjectCard({ project, size = "default" }: { project: Project; size?: "default" | "large" }) {
  void size;
  return (
    <Link
      to="/projects/$slug"
      params={{ slug: project.slug }}
      className="group block"
    >
      <div className="overflow-hidden rounded-sm">
        <img
          src={project.image}
          alt={project.title}
          loading="lazy"
          className="media-photo-fluid transition duration-700 ease-out group-hover:scale-[1.02]"
        />
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-xl tracking-[-0.02em]">{project.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{project.location}</p>
        </div>
        <span className="eyebrow shrink-0 pt-1">{project.category}</span>
      </div>
      <p className="mt-3 max-w-[42ch] text-[0.95rem] text-muted-foreground">{project.outcome}</p>
      <span className="mt-4 inline-flex items-center gap-2 text-[0.78rem] font-medium tracking-[0.12em] uppercase">
        View project
        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

export function Faq({ items, light }: { items: { q: string; a: string }[]; light?: boolean }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className={cn("divide-y", light ? "divide-primary-foreground/15 border-y border-primary-foreground/15" : "divide-border border-y border-border")}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex min-h-[64px] w-full items-center justify-between gap-6 py-5 text-left"
            >
              <span className="font-display text-[1.15rem] tracking-[-0.02em]">{item.q}</span>
              {isOpen ? <Minus className="size-4 shrink-0" /> : <Plus className="size-4 shrink-0" />}
            </button>
            <div className={cn("grid transition-all duration-300", isOpen ? "grid-rows-[1fr] pb-6" : "grid-rows-[0fr]")}>
              <div className="overflow-hidden">
                <p className={cn("max-w-[62ch] text-[0.98rem] leading-relaxed", light ? "text-primary-foreground/70" : "text-muted-foreground")}>
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ProcessBlock({ light }: { light?: boolean }) {
  return (
    <div className="grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
      {processSteps.map((s) => (
        <div key={s.n} className={cn("p-8", light ? "bg-stone-deep" : "bg-background")}>
          <p className={cn("font-display text-3xl", light ? "text-primary-foreground/35" : "text-copper")}>{s.n}</p>
          <h3 className="mt-6 text-[1.05rem] font-medium">{s.title}</h3>
          <p className={cn("mt-2 text-sm leading-relaxed", light ? "text-primary-foreground/65" : "text-muted-foreground")}>{s.body}</p>
        </div>
      ))}
    </div>
  );
}

export function TrustBlock() {
  return (
    <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {trustPoints.map((t) => (
        <div key={t.title} className="border-t border-border pt-5">
          <h3 className="text-[1.05rem] font-medium">{t.title}</h3>
          <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-muted-foreground">{t.body}</p>
        </div>
      ))}
    </div>
  );
}

export function ReviewsBlock({ limit }: { limit?: number }) {
  const { reviews } = useLoaderData({ from: "__root__" });
  const items = typeof limit === "number" ? reviews.slice(0, limit) : reviews;
  return (
    <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3">
      {items.map((r) => (
        <figure key={r.id} className="flex flex-col border-t border-border pt-6">
          <div className="flex gap-0.5 text-copper" aria-label={`${r.rating} out of 5`}>
            {Array.from({ length: r.rating }).map((_, k) => (
              <Star key={k} className="size-3.5 fill-current" />
            ))}
          </div>
          {r.serviceLabel && <p className="eyebrow mt-4">{r.serviceLabel}</p>}
          <blockquote className="mt-3 flex-1 text-[1.02rem] leading-relaxed">{r.body}</blockquote>
          <figcaption className="mt-6 text-sm">
            <span className="font-medium">{r.authorName}</span>
            <span className="text-muted-foreground"> · {r.area}</span>
            <p className="eyebrow mt-2">
              {r.sourceUrl ? (
                <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {r.source}
                </a>
              ) : (
                r.source
              )}
            </p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function RelatedProjects({ exclude }: { exclude?: string }) {
  const { projects } = useLoaderData({ from: "__root__" });
  const items = projects.filter((p) => p.slug !== exclude).slice(0, 3);
  return (
    <div className="grid gap-10 md:grid-cols-3">
      {items.map((p) => (
        <ProjectCard key={p.slug} project={p} />
      ))}
    </div>
  );
}

export function FinalCta({
  title = "Have something that needs sorted?",
  body = "Tell Alin what you need and send a few photos if they help. You don't need to know what the job is called.",
}: {
  title?: string;
  body?: string;
}) {
  const { business } = useLoaderData({ from: "__root__" });
  const phone = business?.phone ?? fallbackBusiness.phone;
  const phoneLabel = business?.phoneLabel ?? fallbackBusiness.phoneLabel;
  return (
    <section className="bg-stone-deep text-primary-foreground">
      <div className="shell grid gap-10 py-16 sm:py-20 md:grid-cols-[1.2fr_1fr] md:items-end md:py-28">
        <div>
          <h2 className="display-lg max-w-[16ch]">{title}</h2>
          <p className="mt-6 max-w-[46ch] text-[1.05rem] leading-relaxed text-primary-foreground/70">{body}</p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row md:justify-end">
          <ButtonLink to="/quote" variant="light" className="w-full sm:w-auto">
            Request a quote
          </ButtonLink>
          <a
            href={`tel:${phone.replace(/\s/g, "")}`}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-sm border border-primary-foreground/25 px-6 text-[0.8rem] font-medium tracking-[0.12em] uppercase transition-colors hover:bg-primary-foreground/10 sm:w-auto"
          >
            {phoneLabel}
          </a>
        </div>
      </div>
    </section>
  );
}
