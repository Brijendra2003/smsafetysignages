import Link from "next/link";
import { ArrowRight, ShieldCheck, Star, Truck } from "lucide-react";
import type { Client, HeroSlide, Stat } from "@/lib/types";
import { site } from "@/lib/site";
import { initials } from "@/lib/utils";
import { siteButton } from "@/components/site/site-button";
import { HeroCarousel } from "./hero-carousel";

const avatarTints = ["bg-clay-100 text-clay-700", "bg-tile-sage text-success-700", "bg-tile-sky text-brand-700", "bg-tile-butter text-accent-800"];

/** Split hero: headline and social proof on the left, the admin-managed product carousel inside a large circle on the right. */
export function Hero({ slides, clients, stat, rating }: { slides: HeroSlide[]; clients: Client[]; stat?: Stat; rating?: number }) {
  const faces = clients.slice(0, 4);
  return (
    <section className="relative overflow-hidden" aria-label="Welcome">
      <div className="container-page relative grid items-center gap-10 pb-16 pt-10 lg:min-h-[560px] lg:grid-cols-[1fr_1.05fr] lg:gap-6 lg:pb-20 lg:pt-6">
        <div className="anim-intro max-w-xl">
          <p className="kicker">Made in Mumbai · Since {site.founded}</p>
          <h1 className="mt-4 font-display text-[2.6rem] font-semibold leading-[1.05] tracking-tight text-brand-900 sm:text-6xl lg:text-[4.1rem]">
            Safety You Can See.
            <br />
            <span className="text-clay-600">Protection</span> You Trust.
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-600 sm:text-base">
            ISO 7010 safety signs, LED exit lights and glow-in-the-dark signage. Made in our own factory, delivered across India.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/products" className={siteButton("solid", "lg")}>
              Explore Products <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/contact" className="text-sm font-semibold text-brand-900 underline decoration-clay-500 decoration-2 underline-offset-[6px] hover:text-clay-600">
              Get a free quote
            </Link>
          </div>

          {(faces.length > 0 || stat) && (
            <div className="mt-10 flex items-center gap-4">
              {faces.length > 0 && (
                <ul className="flex -space-x-3" aria-hidden>
                  {faces.map((c, i) => (
                    <li key={c.id} className={`grid size-11 place-items-center rounded-full border-[3px] border-cream font-display text-xs font-semibold ${avatarTints[i % avatarTints.length]}`}>
                      {initials(c.name)}
                    </li>
                  ))}
                </ul>
              )}
              <div>
                {stat && (
                  <p className="text-sm font-semibold text-brand-900">
                    {stat.value} {stat.label}
                  </p>
                )}
                {rating ? (
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-brand-900" aria-label={`Rated ${rating} out of 5`}>
                    <span className="flex gap-0.5" aria-hidden>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} className={`size-3.5 ${i < Math.round(rating) ? "fill-safety-400 text-safety-400" : "text-sand-300"}`} />
                      ))}
                    </span>
                    {rating.toFixed(1)}
                  </p>
                ) : (
                  <p className="mt-0.5 text-xs text-ink-500">Factories, hospitals, metros & PSUs</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Product carousel inside a large circle (slides managed in Admin → Hero Slides) */}
        <div className="relative mx-auto w-full max-w-[580px]">
          <HeroCarousel slides={slides} />

          {/* Floating proof chips */}
          <div className="anim-float pointer-events-none absolute left-0 top-[14%] flex items-center gap-2.5 rounded-xl bg-white/95 px-3.5 py-2.5 shadow-card sm:-left-4">
            <span className="grid size-8 place-items-center rounded-full bg-tile-sage text-success-700">
              <ShieldCheck className="size-4" strokeWidth={1.8} />
            </span>
            <span className="text-xs leading-tight">
              <strong className="block font-semibold text-brand-900">ISO 7010</strong>
              <span className="text-ink-500">Compliant pictograms</span>
            </span>
          </div>
          <div className="anim-float pointer-events-none absolute right-12 top-[3%] flex items-center gap-2.5 rounded-xl bg-white/95 px-3.5 py-2.5 shadow-card [animation-delay:1.2s] sm:right-16">
            <span className="grid size-8 place-items-center rounded-full bg-clay-50 text-clay-600">
              <Truck className="size-4" strokeWidth={1.8} />
            </span>
            <span className="text-xs leading-tight">
              <strong className="block font-semibold text-brand-900">48–72 hr</strong>
              <span className="text-ink-500">Pan-India dispatch</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
