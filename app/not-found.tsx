import Image from "next/image";
import Link from "next/link";
import { productPhotos } from "@/lib/product-photos";
import { siteButton } from "@/components/site/site-button";

const exitPhoto = productPhotos["emergency-direction-signs"];

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-cream px-4 py-16 text-center">
      <div className="relative size-60 overflow-hidden rounded-full border-8 border-white bg-sand shadow-card">
        <Image src={exitPhoto.src} alt="Emergency exit direction sign" fill sizes="240px" className="object-cover" style={{ objectPosition: exitPhoto.position }} />
      </div>
      <p className="kicker mt-6">Error 404</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-brand-900 sm:text-4xl">This page took the wrong exit</h1>
      <p className="mt-3 max-w-md text-ink-500">The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s get you back on the safe route.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className={siteButton("solid", "md")}>
          Back to home
        </Link>
        <Link href="/products" className={siteButton("outline", "md")}>
          Browse products
        </Link>
      </div>
    </div>
  );
}
