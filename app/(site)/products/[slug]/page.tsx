import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, CheckCircle2, Factory, ShieldCheck, Truck } from "lucide-react";
import { getProductBySlug, getProducts, getRelatedProducts, getSettings } from "@/lib/data/public";
import { site, whatsappLink } from "@/lib/site";
import { cldUrl, formatINR } from "@/lib/utils";
import { siteButton } from "@/components/site/site-button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { ProductDetailSkeleton } from "@/components/ui/skeletons";
import { SectionHeading, viewAllClass } from "@/components/ui/section-heading";
import { QuantityAddToQuote } from "@/components/site/add-to-quote";
import { JsonLd } from "@/components/site/json-ld";
import { LeadForm } from "@/components/site/lead-form";
import { Breadcrumbs } from "@/components/site/page-hero";
import { ProductCard } from "@/components/site/product-card";
import { ProductGallery } from "@/components/site/product-gallery";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const image = product.images[0] ? cldUrl(product.images[0], 1200) : "/brand/logo.png";
  return {
    title: product.name,
    description: product.short_description ?? site.description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { title: product.name, description: product.short_description ?? undefined, images: [image] },
  };
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [related, settings] = await Promise.all([getRelatedProducts(product, 4), getSettings()]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description ?? undefined,
    sku: product.sku ?? undefined,
    image: product.images.length ? product.images.map((i) => cldUrl(i, 1200)) : [`${site.url}/brand/logo.png`],
    brand: { "@type": "Brand", name: site.name },
    category: product.category?.name,
    ...(product.price !== null && {
      offers: {
        "@type": "Offer",
        priceCurrency: "INR",
        price: product.price,
        availability: "https://schema.org/InStock",
        url: `${site.url}/products/${product.slug}`,
      },
    }),
  };

  const item = { product_id: product.id, name: product.name, slug: product.slug };

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="container-page pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/products", label: "Products" },
            ...(product.category ? [{ href: `/products?category=${product.category.slug}`, label: product.category.name }] : []),
            { label: product.name },
          ]}
        />
      </div>

      <section className="container-page grid gap-8 py-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery name={product.name} slug={product.slug} categorySlug={product.category?.slug} images={product.images} badge={product.badge} />

        <div className="anim-intro">
          {product.category && <p className="kicker">{product.category.name}</p>}
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-brand-900 sm:text-[2.6rem]">{product.name}</h1>
          {product.short_description && <p className="mt-3 text-base text-ink-600">{product.short_description}</p>}

          <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-y border-sand-200 py-4">
            {product.price !== null ? (
              <>
                <span className="font-display text-3xl font-semibold text-clay-600">{formatINR(product.price)}</span>
                <span className="text-sm text-ink-600">/ {product.unit || "piece"} + GST</span>
              </>
            ) : (
              <span className="font-display text-xl font-semibold text-clay-600">Price on request · bulk slab rates</span>
            )}
            {product.min_order_qty > 1 && (
              <span className="w-full text-sm text-ink-600">
                Minimum order: {product.min_order_qty} {product.unit || "piece"}
              </span>
            )}
          </div>

          {product.features.length > 0 && (
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {product.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-ink-700">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-clay-600" strokeWidth={1.8} aria-hidden /> {f}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-7 space-y-3">
            <QuantityAddToQuote item={item} min={product.min_order_qty} unit={product.unit} />
            <a
              href={whatsappLink(settings.whatsapp, `Hi SM Safety, I'm interested in "${product.name}". Please share price and details.`)}
              target="_blank"
              rel="noopener noreferrer"
              className={siteButton("whatsapp", "lg", "w-full sm:w-auto")}
            >
              <WhatsAppIcon className="size-5" /> Ask on WhatsApp
            </a>
          </div>

          <ul className="mt-7 grid grid-cols-3 gap-2 rounded-2xl bg-white p-4 text-center text-xs font-semibold text-brand-900 shadow-card">
            <li className="flex flex-col items-center gap-1.5">
              <ShieldCheck className="size-7 text-clay-600" strokeWidth={1.5} aria-hidden /> ISO 7010 compliant
            </li>
            <li className="flex flex-col items-center gap-1.5 border-x border-sand-200">
              <Factory className="size-7 text-clay-600" strokeWidth={1.5} aria-hidden /> Made in our factory
            </li>
            <li className="flex flex-col items-center gap-1.5">
              <Truck className="size-7 text-clay-600" strokeWidth={1.5} aria-hidden /> Pan-India delivery
            </li>
          </ul>
        </div>
      </section>

      <section className="container-page grid gap-8 pb-16 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-6">
          {product.description && (
            <div className="rounded-2xl bg-white p-6 shadow-card">
              <h2 className="font-display text-xl font-semibold text-brand-900">About this product</h2>
              <p className="mt-3 whitespace-pre-line text-ink-600">{product.description}</p>
            </div>
          )}
          {product.specs.length > 0 && (
            <div className="overflow-hidden rounded-2xl bg-white shadow-card">
              <h2 className="border-b border-sand-200 px-6 py-4 font-display text-xl font-semibold text-brand-900">Specifications</h2>
              <dl className="divide-y divide-sand-200 [&>div:nth-child(even)]:bg-cream/60">
                {product.specs.map((s) => (
                  <div key={s.label} className="grid grid-cols-[40%_1fr] gap-4 px-6 py-3 text-sm">
                    <dt className="font-semibold text-ink-500">{s.label}</dt>
                    <dd className="text-brand-900">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-card sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-brand-900">Enquire about this product</h2>
          <p className="mb-5 mt-1 text-sm text-ink-500">Share quantity, size or material and we&apos;ll send a quote.</p>
          <LeadForm
            source="product"
            submitLabel="Request quote"
            defaultSubject={product.name}
            extraItems={[{ ...item, quantity: product.min_order_qty }]}
          />
        </div>
      </section>

      {related.length > 0 && (
        <section className="pb-16 pt-4">
          <div className="container-page">
            <SectionHeading
              title="You May Also Need"
              action={
                <Link href={product.category ? `/products?category=${product.category.slug}` : "/products"} className={viewAllClass}>
                  View all <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              }
            />
            <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
