"use client";

import Link from "next/link";
import { ArrowRight, ClipboardList, Minus, Plus, Trash2 } from "lucide-react";
import { siteButton } from "./site-button";
import { ProductVisual } from "@/components/ui/product-visual";
import { Skeleton } from "@/components/ui/skeletons";
import { LeadForm } from "./lead-form";
import { useQuote } from "./quote-provider";

export function QuoteBasket() {
  const { items, ready, setQuantity, remove } = useQuote();

  if (!ready) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]" role="status" aria-label="Loading your basket">
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div>
        {items.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-sand-300 bg-white px-6 py-14 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-sand">
              <ClipboardList className="size-9 text-clay-600" strokeWidth={1.4} aria-hidden />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold text-brand-900">Your basket is empty</h2>
            <p className="mt-1 max-w-sm text-sm text-ink-500">Add products from the catalogue, or just send us your requirement with the form.</p>
            <Link href="/products" className={siteButton("solid", "md", "mt-5")}>
              Browse products <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.product_id} className="anim-pop flex items-center gap-4 rounded-xl bg-white p-3 shadow-card">
                <Link href={`/products/${item.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-sand">
                  <ProductVisual name={item.name} slug={item.slug} sizes="80px" fallback="photo" className="absolute inset-0" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${item.slug}`} className="line-clamp-2 text-sm font-semibold text-brand-900 hover:text-clay-600">
                    {item.name}
                  </Link>
                  <div className="mt-2 flex h-9 w-fit items-center overflow-hidden rounded-md border border-sand-300">
                    <button onClick={() => setQuantity(item.product_id, item.quantity - 1)} className="grid h-full w-9 place-items-center hover:bg-sand" aria-label={`Decrease ${item.name}`}>
                      <Minus className="size-3.5" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => setQuantity(item.product_id, Number(e.target.value) || 1)}
                      className="h-full w-14 border-x border-sand-300 text-center text-sm font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                      aria-label={`Quantity of ${item.name}`}
                    />
                    <button onClick={() => setQuantity(item.product_id, item.quantity + 1)} className="grid h-full w-9 place-items-center hover:bg-sand" aria-label={`Increase ${item.name}`}>
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                </div>
                <button onClick={() => remove(item.product_id)} className="grid size-10 place-items-center rounded-full text-ink-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Remove ${item.name}`}>
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {items.length > 0 && (
          <Link href="/products" className="mt-4 inline-block text-sm font-semibold text-clay-600 hover:underline">
            + Add more products
          </Link>
        )}
      </div>
      <div className="h-fit rounded-2xl bg-white p-5 shadow-card sm:p-7 lg:sticky lg:top-24">
        <h2 className="font-display text-2xl font-semibold text-brand-900">Your details</h2>
        <p className="mb-5 mt-1 text-sm text-ink-500">
          {items.length ? `${items.length} product${items.length > 1 ? "s" : ""} will be sent with your request.` : "Tell us what you need."}
        </p>
        <LeadForm source="quote" withBasket showCity submitLabel="Request quotation" />
      </div>
    </div>
  );
}
