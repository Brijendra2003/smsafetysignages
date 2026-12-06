import type { Metadata } from "next";
import { Suspense } from "react";
import { getCategories, getProducts, getSettings } from "@/lib/data/public";
import { ProductCatalog } from "@/components/site/catalog";
import { CtaSection } from "@/components/site/cta-section";
import { PageHero } from "@/components/site/page-hero";
import { ProductGridSkeleton, Skeleton } from "@/components/ui/skeletons";

export const metadata: Metadata = {
  title: "Products",
  description: "Safety signages, LED emergency & exit lights, glow signs, fire safety signs, evacuation plans and safety tapes, manufactured in-house and delivered across India.",
  alternates: { canonical: "/products" },
};

function CatalogFallback() {
  return (
    <div>
      <div className="mb-6 flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-10 w-28 rounded-full" />
        ))}
      </div>
      <ProductGridSkeleton count={8} />
    </div>
  );
}

export default async function ProductsPage() {
  const [products, categories, settings] = await Promise.all([getProducts(), getCategories(), getSettings()]);
  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Products" }]}
        eyebrow="Our products"
        title="Safety Products, Factory Direct"
        sub="Every item is manufactured at our own unit. Add what you need to your quote basket and we'll send one consolidated price, including custom sizes and materials."
      />
      <section className="container-page py-10 sm:py-14">
        <Suspense fallback={<CatalogFallback />}>
          <ProductCatalog products={products} categories={categories} />
        </Suspense>
      </section>
      <CtaSection settings={settings} categories={categories} />
    </>
  );
}
