"use client";

import { useState } from "react";
import { Check, ClipboardPlus, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuote } from "./quote-provider";
import { siteButton } from "./site-button";

type Item = { product_id: string; name: string; slug: string };

export function AddToQuoteButton({ item, className }: { item: Item; className?: string }) {
  const { add, items, ready } = useQuote();
  const inBasket = ready && items.some((i) => i.product_id === item.product_id);
  return (
    <button type="button" onClick={() => add(item)} className={cn(siteButton(inBasket ? "dark" : "solid", "sm"), inBasket && "!bg-success-600 !shadow-none hover:!bg-success-700", className)}>
      {inBasket && <Check className="size-3.5" />}
      {inBasket ? "Added" : "Add to Quote"}
    </button>
  );
}

/** Small icon button for the card corner (the reference's wishlist heart). */
export function QuickAddIcon({ item }: { item: Item }) {
  const { add, items, ready } = useQuote();
  const inBasket = ready && items.some((i) => i.product_id === item.product_id);
  return (
    <button
      type="button"
      onClick={() => add(item)}
      aria-label={inBasket ? `${item.name} is in your quote basket, add one more` : `Add ${item.name} to quote basket`}
      className={cn("grid size-8 place-items-center rounded-full transition", inBasket ? "text-success-600" : "text-brand-900 hover:text-clay-600")}
    >
      {inBasket ? <Check className="size-4" /> : <ClipboardPlus className="size-4" strokeWidth={1.6} />}
    </button>
  );
}

export function QuantityAddToQuote({ item, min = 1, unit }: { item: Item; min?: number; unit?: string | null }) {
  const { add } = useQuote();
  const [qty, setQty] = useState(min);
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <span className="mb-2 block text-xs font-semibold text-brand-900">Quantity{unit ? ` (${unit})` : ""}</span>
        <div className="flex h-12 items-center overflow-hidden rounded-md border border-sand-300 bg-white">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-full w-11 place-items-center text-brand-900 hover:bg-sand" aria-label="Decrease quantity">
            <Minus className="size-4" />
          </button>
          <input
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
            className="h-full w-16 border-x border-sand-300 text-center font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
            aria-label="Quantity"
          />
          <button type="button" onClick={() => setQty((q) => q + 1)} className="grid h-full w-11 place-items-center text-brand-900 hover:bg-sand" aria-label="Increase quantity">
            <Plus className="size-4" />
          </button>
        </div>
      </div>
      <button type="button" onClick={() => add(item, qty)} className={siteButton("solid", "lg", "flex-1 sm:flex-none")}>
        <ClipboardPlus className="size-4" /> Add to Quote
      </button>
    </div>
  );
}
