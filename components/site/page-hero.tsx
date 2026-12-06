import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

type Crumb = { href?: string; label: string };

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1 text-xs text-ink-500">
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3" aria-hidden />}
            {c.href ? (
              <Link href={c.href} className="hover:text-clay-600">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-brand-900">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Inner-page banner: rounded sand panel with the large circle motif from the home hero. */
export function PageHero({ crumbs, eyebrow, title, sub, children }: { crumbs: Crumb[]; eyebrow: string; title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <section className="container-page pt-6">
      <div className="relative overflow-hidden rounded-3xl bg-sand px-6 py-12 sm:px-12 sm:py-16">
        <span className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full bg-tile-sand" aria-hidden />
        <span className="pointer-events-none absolute -bottom-32 right-40 hidden size-64 rounded-full border border-sand-300 sm:block" aria-hidden />
        <div className="anim-intro relative max-w-3xl">
          <Breadcrumbs items={crumbs} />
          <p className="kicker mt-6">{eyebrow}</p>
          <h1 className="mt-3 font-display text-[2rem] font-semibold leading-[1.1] tracking-tight text-brand-900 sm:text-5xl">{title}</h1>
          {sub && <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-600 sm:text-base">{sub}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
