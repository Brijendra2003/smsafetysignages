"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ProductVisual } from "@/components/ui/product-visual";

type Props = { name: string; slug: string; categorySlug?: string | null; images: string[]; badge: string | null };

export function ProductGallery({ name, slug, categorySlug, images, badge }: Props) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand">
        <ProductVisual
          key={active}
          name={name}
          slug={slug}
          categorySlug={categorySlug}
          image={images[active]}
          priority
          fallback="photo"
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="anim-pop absolute inset-0"
        />
        {badge && <span className="absolute left-4 top-4 rounded-[4px] bg-clay-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">{badge}</span>}
      </div>
      {images.length > 1 && (
        <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === active}
              className={cn("relative size-20 shrink-0 overflow-hidden rounded-lg border-2 bg-white", i === active ? "border-clay-600" : "border-transparent hover:border-sand-300")}
            >
              <ProductVisual name={`${name} ${i + 1}`} slug={slug} image={src} sizes="80px" fallback="photo" className="absolute inset-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
