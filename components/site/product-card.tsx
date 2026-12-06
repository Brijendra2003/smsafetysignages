import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import { ProductVisual } from "@/components/ui/product-visual";
import { AddToQuoteButton, QuickAddIcon } from "./add-to-quote";

/** Reference-style card: soft rounded image tile with a badge and corner action, then name and price underneath. */
export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const href = `/products/${product.slug}`;
  const item = { product_id: product.id, name: product.name, slug: product.slug };
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-sand">
        <Link href={href} className="absolute inset-0 block" tabIndex={-1} aria-hidden>
          <ProductVisual
            name={product.name}
            slug={product.slug}
            categorySlug={product.category?.slug}
            image={product.images[0]}
            priority={priority}
            fallback="photo"
            className="absolute inset-0 transition duration-700 group-hover:scale-[1.06]"
          />
        </Link>
        {product.badge && (
          <span className="absolute left-3 top-3 z-10 rounded-[4px] bg-clay-600 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">{product.badge}</span>
        )}
        <div className="absolute right-2.5 top-2.5 z-10 rounded-full bg-white/90 shadow-sm backdrop-blur">
          <QuickAddIcon item={item} />
        </div>
        {/* Slides up on hover for mouse users; touch users use the corner button */}
        <div className="absolute inset-x-3 bottom-3 z-10 hidden translate-y-[140%] transition duration-300 group-focus-within:translate-y-0 group-hover:translate-y-0 [@media(hover:hover)]:block">
          <AddToQuoteButton item={item} className="w-full" />
        </div>
      </div>
      <div className="flex flex-1 flex-col pt-3">
        <p className="text-[11px] text-ink-500">{product.category?.name ?? "Safety product"}</p>
        <h3 className="mt-0.5 line-clamp-2 text-[13px] font-medium leading-snug text-brand-900 sm:text-sm">
          <Link href={href} className="hover:text-clay-600">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 text-sm font-semibold text-clay-600 sm:text-[15px]">
          {product.price !== null ? (
            <>
              {formatINR(product.price)}
              <span className="text-xs font-normal text-ink-400"> / {product.unit || "piece"}</span>
            </>
          ) : (
            <span className="text-[13px]">Price on request</span>
          )}
        </p>
      </div>
    </article>
  );
}
