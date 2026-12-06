"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState, useTransition } from "react";
import { PackageSearch, Search, X } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { ProductCard } from "./product-card";

/** Client-side filter + search over the cached catalogue, synced to ?category= and ?q=. */
export function ProductCatalog({ products, categories }: { products: Product[]; categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const category = params.get("category") ?? "";
  const [q, setQ] = useState(params.get("q") ?? "");
  const deferredQ = useDeferredValue(q);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- keep input in sync with back/forward navigation
    setQ(params.get("q") ?? "");
  }, [params]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  const filtered = useMemo(() => {
    const term = deferredQ.trim().toLowerCase();
    return products.filter((p) => {
      if (category && p.category?.slug !== category) return false;
      if (!term) return true;
      return [p.name, p.short_description, p.category?.name, ...p.features].some((s) => s?.toLowerCase().includes(term));
    });
  }, [products, category, deferredQ]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of products) if (p.category?.slug) m.set(p.category.slug, (m.get(p.category.slug) ?? 0) + 1);
    return m;
  }, [products]);

  const chip = (active: boolean) =>
    cn(
      "shrink-0 rounded-full px-4 py-2 text-[13px] font-medium transition",
      active ? "bg-clay-600 text-white shadow-clay" : "bg-white text-brand-900 shadow-sm ring-1 ring-sand-200 hover:ring-clay-200 hover:text-clay-600",
    );

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
          <button className={chip(!category)} onClick={() => setParam("category", "")}>
            All <span className="opacity-60">({products.length})</span>
          </button>
          {categories.map((c) => (
            <button key={c.id} className={chip(category === c.slug)} onClick={() => setParam("category", c.slug)}>
              {c.name} <span className="opacity-60">({counts.get(c.slug) ?? 0})</span>
            </button>
          ))}
        </div>
        <form
          role="search"
          className="relative lg:w-80"
          onSubmit={(e) => {
            e.preventDefault();
            setParam("q", q.trim());
          }}
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onBlur={() => q.trim() !== (params.get("q") ?? "") && setParam("q", q.trim())}
            placeholder="Search products…"
            aria-label="Search products"
            className="h-11 w-full rounded-full border border-sand-300 bg-white pl-10 pr-10 text-sm outline-none focus:border-clay-500 focus:ring-2 focus:ring-clay-500/15"
          />
          {pending ? (
            <Spinner className="absolute right-3.5 top-1/2 -translate-y-1/2 text-clay-600" />
          ) : (
            q && (
              <button type="button" onClick={() => (setQ(""), setParam("q", ""))} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-400 hover:text-brand-900" aria-label="Clear search">
                <X className="size-4" />
              </button>
            )
          )}
        </form>
      </div>

      <p className="mb-4 text-sm text-ink-500" aria-live="polite">
        Showing <strong className="text-brand-900">{filtered.length}</strong> product{filtered.length === 1 ? "" : "s"}
        {category && ` in ${categories.find((c) => c.slug === category)?.name ?? category}`}
        {deferredQ && ` for “${deferredQ}”`}
      </p>

      {filtered.length ? (
        <div className={cn("grid grid-cols-2 gap-x-3 gap-y-7 transition-opacity sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4", (pending || q !== deferredQ) && "opacity-60")}>
          {filtered.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-sand-300 bg-white px-6 py-16 text-center">
          <PackageSearch className="size-12 text-ink-300" aria-hidden />
          <h3 className="mt-4 font-display text-xl font-semibold text-brand-900">No products match</h3>
          <p className="mt-1 max-w-sm text-sm text-ink-500">We make custom signs too. Tell us what you need and we&apos;ll quote it.</p>
          <button onClick={() => (setQ(""), router.replace(pathname, { scroll: false }))} className="mt-4 text-sm font-semibold text-clay-600 hover:underline">
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
