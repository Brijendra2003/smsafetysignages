"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { viewAllClass } from "@/components/ui/section-heading";
import { ProductCard } from "@/components/site/product-card";

/** "New Arrivals" row from the reference: title, category tabs, outlined View All, then the grid. */
export function ProductTabs({ products, title = "Best Sellers" }: { products: Product[]; title?: string }) {
  const [tab, setTab] = useState("");

  const tabs = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of products) if (p.category && !seen.has(p.category.slug)) seen.set(p.category.slug, p.category.name);
    return [...seen].slice(0, 4);
  }, [products]);

  const shown = tab ? products.filter((p) => p.category?.slug === tab) : products;

  const tabClass = (active: boolean) =>
    cn(
      "relative shrink-0 py-2 text-[13px] font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-clay-600 after:transition-transform",
      active ? "text-clay-600 after:scale-x-100" : "text-ink-600 after:scale-x-0 hover:text-brand-900",
    );

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-12">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-brand-900 sm:text-[2rem]">{title}</h2>
        <div role="tablist" aria-label="Filter by category" className="no-scrollbar -mx-4 flex gap-7 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          <button role="tab" aria-selected={!tab} className={tabClass(!tab)} onClick={() => setTab("")}>
            All
          </button>
          {tabs.map(([slug, name]) => (
            <button key={slug} role="tab" aria-selected={tab === slug} className={tabClass(tab === slug)} onClick={() => setTab(slug)}>
              {name}
            </button>
          ))}
        </div>
        <Link href={tab ? `/products?category=${tab}` : "/products"} className={cn(viewAllClass, "self-start lg:ml-auto lg:self-auto")}>
          View all <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((p, i) => (
          <ProductCard key={p.id} product={p} priority={i < 2} />
        ))}
      </div>
    </div>
  );
}
