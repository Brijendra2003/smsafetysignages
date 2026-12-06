import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeIndianRupee,
  Building2,
  ClipboardList,
  ClipboardPlus,
  Factory,
  Flame,
  Fuel,
  Hammer,
  Headphones,
  HeartPulse,
  Landmark,
  MessageSquareText,
  PackageCheck,
  Palette,
  PenTool,
  Quote,
  Ship,
  ShieldCheck,
  Star,
  TrainFront,
  Truck,
  Warehouse,
  Wrench,
} from "lucide-react";
import type { Category, Client, Product, Stat, Testimonial } from "@/lib/types";
import { cn, initials } from "@/lib/utils";
import { CountUp } from "@/components/ui/count-up";
import { SectionHeading } from "@/components/ui/section-heading";
import type { SignVariant } from "@/components/ui/sign-art";
import { signVariantFor } from "@/components/ui/product-visual";
import { categoryPhotoFor } from "@/lib/product-photos";
import { SmartImage } from "@/components/ui/smart-image";
import { siteButton } from "@/components/site/site-button";
import { ProductTabs } from "./product-tabs";

const thin = { strokeWidth: 1.5 } as const;

/* ---------------- feature strip (white card under the hero) ---------------- */
const features = [
  { Icon: ShieldCheck, title: "ISO & BIS Compliant", text: "Audit & fire NOC ready" },
  { Icon: Factory, title: "Made In-House", text: "Factory-direct prices" },
  { Icon: Truck, title: "48–72 hr Dispatch", text: "Bulk orders, Pan-India" },
  { Icon: PenTool, title: "Custom Designs", text: "Your logo, size & language" },
];

export function PromiseStrip() {
  return (
    <div className="container-page relative z-10 -mt-4 lg:-mt-8">
      <ul className="grid grid-cols-2 gap-y-6 rounded-2xl bg-white px-4 py-6 shadow-card sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-sand-200 lg:py-7">
        {features.map(({ Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3.5 lg:justify-center lg:px-4">
            <Icon className="size-8 shrink-0 text-clay-600" {...thin} aria-hidden />
            <span className="min-w-0">
              <strong className="block text-[13px] font-semibold text-brand-900 sm:text-sm">{title}</strong>
              <span className="block text-xs text-ink-500">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- category bento grid ---------------- */
type Tile = { bg: string; dark?: boolean };
const TILE: Partial<Record<SignVariant, Tile>> = {
  warning: { bg: "bg-tile-butter" },
  mandatory: { bg: "bg-tile-sky" },
  prohibition: { bg: "bg-tile-blush" },
  "exit-light": { bg: "bg-tile-sage" },
  "twin-light": { bg: "bg-tile-sage" },
  exit: { bg: "bg-tile-sage" },
  glow: { bg: "bg-brand-900", dark: true },
  fire: { bg: "bg-tile-blush" },
  "fire-exit": { bg: "bg-tile-sage" },
  evacuation: { bg: "bg-tile-sky" },
  tape: { bg: "bg-tile-sand" },
};
const tileFor = (v: SignVariant): Tile => TILE[v] ?? { bg: "bg-tile-sand" };

function TileText({ c, dark, big }: { c: Category; dark?: boolean; big?: boolean }) {
  return (
    <div className={cn("relative z-10", big ? "max-w-[60%]" : "max-w-[58%]")}>
      <h3 className={cn("font-display font-semibold leading-[1.15] tracking-tight", big ? "text-2xl sm:text-[1.75rem]" : "text-lg sm:text-xl", dark ? "text-white" : "text-brand-900")}>
        {c.name}
      </h3>
      {c.tagline && <p className={cn("mt-2 text-xs leading-relaxed sm:text-[13px]", dark ? "text-white/70" : "text-ink-600")}>{c.tagline}</p>}
      <span className={cn("mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]", dark ? "text-white" : "text-brand-900")}>
        Explore <ArrowRight className="size-3.5 transition group-hover:translate-x-1" aria-hidden />
      </span>
    </div>
  );
}

/** Uploaded category image if there is one, otherwise a stock photo of that product type. */
function categoryImage(c: Category) {
  return c.image_url ? { src: c.image_url, position: "50% 50%" } : categoryPhotoFor(c.slug);
}

export function CategoryBento({ categories }: { categories: Category[] }) {
  if (!categories.length) return null;
  const [lead, ...rest] = categories;
  const small = rest.slice(0, 5);
  const leadTile = tileFor(signVariantFor(lead.slug));
  const leadImg = categoryImage(lead);

  return (
    <section className="pb-6 pt-14 sm:pt-16">
      <div className="container-page">
        <SectionHeading
          title="Shop by Category"
          action={
            <Link href="/products" className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-clay-600 hover:text-clay-700">
              All products <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          }
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:auto-rows-[215px] lg:grid-cols-4">
          {/* Lead category: tall tile */}
          <li className="sm:col-span-2 lg:col-span-1 lg:row-span-2">
            <Link
              href={`/products?category=${lead.slug}`}
              className={cn("group relative flex h-full min-h-[340px] flex-col overflow-hidden rounded-2xl p-6 sm:p-8", leadTile.bg)}
            >
              <TileText c={lead} dark={leadTile.dark} big />
              {/* Photo fills the lower part of the tall tile and fades into the tile colour */}
              <SmartImage
                src={leadImg.src}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 25vw"
                className="object-cover transition duration-700 group-hover:scale-105"
                style={{ objectPosition: leadImg.position }}
                wrapperClassName="absolute inset-x-0 bottom-0 h-[58%] [mask-image:linear-gradient(to_bottom,transparent,#000_38%)]"
              />
            </Link>
          </li>

          {small.map((c) => {
            const t = tileFor(signVariantFor(c.slug));
            const img = categoryImage(c);
            return (
              <li key={c.id}>
                <Link href={`/products?category=${c.slug}`} className={cn("group relative flex h-full min-h-[190px] flex-col justify-center overflow-hidden rounded-2xl p-5 sm:p-6", t.bg)}>
                  {/* Photo on the right half, fading into the tile colour behind the text */}
                  <SmartImage
                    src={img.src}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 60vw, (max-width: 1024px) 30vw, 15vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                    style={{ objectPosition: img.position }}
                    wrapperClassName="absolute inset-y-0 right-0 w-[52%] [mask-image:linear-gradient(to_right,transparent,#000_40%)]"
                  />
                  <TileText c={c} dark={t.dark} />
                </Link>
              </li>
            );
          })}

          {/* Closing tile: custom work */}
          <li>
            <Link href="/contact" className="group relative flex h-full min-h-[190px] flex-col justify-center overflow-hidden rounded-2xl bg-clay-600 p-5 text-white sm:p-6">
              <span className="absolute -right-8 -top-8 size-36 rounded-full bg-white/10" aria-hidden />
              <span className="absolute -bottom-10 right-6 size-24 rounded-full bg-white/10" aria-hidden />
              <PenTool className="relative size-7" {...thin} aria-hidden />
              <h3 className="relative mt-3 font-display text-lg font-semibold leading-tight sm:text-xl">Custom Signs</h3>
              <p className="relative mt-1.5 max-w-[80%] text-xs text-white/80 sm:text-[13px]">Your logo, language, size and material. Any quantity.</p>
              <span className="relative mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]">
                Get a quote <ArrowRight className="size-3.5 transition group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}

/** Kept for older imports: the category grid is now the bento layout. */
export const CategoryCircles = CategoryBento;

/* ---------------- best sellers (tabbed grid) ---------------- */
export function FeaturedProducts({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="py-14 sm:py-16">
      <div className="container-page">
        <ProductTabs products={products} />
      </div>
    </section>
  );
}

/* ---------------- offer banner ---------------- */
const offerSteps = [
  { Icon: ClipboardPlus, title: "Add to Quote", text: "Pick your signs" },
  { Icon: MessageSquareText, title: "Share Details", text: "Sizes & quantity" },
  { Icon: BadgeIndianRupee, title: "Get Best Price", text: "Within 1 working day" },
];

/** Scalloped seal, like a price sticker. */
function Seal({ className, top, bottom }: { className?: string; top: string; bottom: string }) {
  const n = 18;
  const R = 52;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [60 + R * Math.cos(a), 60 + R * Math.sin(a)].map((x) => x.toFixed(2)).join(" ");
  });
  const d = `M${pts[0]} ` + pts.slice(1).map((p) => `A9.6 9.6 0 0 1 ${p}`).join(" ") + "Z";
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={`${top} ${bottom}`}>
      <path d={d} fill="var(--color-clay-600)" />
      <circle cx="60" cy="60" r="43" fill="none" stroke="#fff" strokeOpacity=".35" strokeDasharray="2 3" />
      <text x="60" y="56" textAnchor="middle" fill="#fff" fontFamily="var(--font-display)" fontWeight="700" fontSize="19">
        {top}
      </text>
      <text x="60" y="75" textAnchor="middle" fill="#fff" fontFamily="var(--font-display)" fontWeight="600" fontSize="12" letterSpacing="1.5">
        {bottom}
      </text>
    </svg>
  );
}

export function OfferBanner() {
  return (
    <section className="pb-14 sm:pb-16">
      <div className="container-page">
        <div className="relative grid items-center gap-8 overflow-hidden rounded-2xl border border-clay-100 bg-clay-50 px-6 py-8 sm:px-10 lg:grid-cols-[1.15fr_1.35fr_auto] lg:gap-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <span className="grid size-20 shrink-0 place-items-center rounded-full bg-clay-600 text-white shadow-clay">
              <ClipboardList className="size-9" strokeWidth={1.4} aria-hidden />
            </span>
            <div>
              <p className="kicker !text-[11px]">Bulk order offer</p>
              <h2 className="mt-1 font-display text-2xl font-semibold leading-tight text-brand-900 sm:text-[1.9rem]">Factory Rates on Bulk Orders</h2>
              <p className="mt-1 text-sm text-ink-600">One consolidated quote for your whole site.</p>
              <Link href="/quote" className={siteButton("solid", "sm", "mt-4")}>
                Claim bulk pricing <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>

          <ol className="grid grid-cols-3 items-start gap-2 lg:border-l lg:border-clay-100 lg:pl-10">
            {offerSteps.map(({ Icon, title, text }, i) => (
              <li key={title} className="relative flex flex-col items-center text-center">
                <Icon className="size-8 text-clay-600" {...thin} aria-hidden />
                <strong className="mt-2 text-[13px] font-semibold text-brand-900">{title}</strong>
                <span className="text-[11px] text-ink-500">{text}</span>
                {i < offerSteps.length - 1 && <ArrowRight className="absolute -right-2 top-2 size-4 text-clay-200 sm:right-0" aria-hidden />}
              </li>
            ))}
          </ol>

          <Seal top="FACTORY" bottom="DIRECT" className="anim-float mx-auto hidden size-32 drop-shadow-[0_12px_18px_rgb(194_74_33/0.35)] sm:block lg:mx-0" />
        </div>
      </div>
    </section>
  );
}

/** Kept for older imports. */
export const PromoBanner = OfferBanner;

/* ---------------- how it works ---------------- */
const steps = [
  { Icon: MessageSquareText, title: "Share your requirement", text: "Send a list, a photo of your site or your floor plan by form, call or WhatsApp." },
  { Icon: Palette, title: "Design & quote", text: "We suggest the right signs and sizes, share artwork proofs and a clear quotation." },
  { Icon: Wrench, title: "Manufacture", text: "Once approved, your order is printed and assembled at our own factory." },
  { Icon: PackageCheck, title: "Dispatch & install", text: "Packed safely and shipped across India. Installation support in the Mumbai region." },
];

export function ProcessSteps() {
  return (
    <section className="py-14 sm:py-16">
      <div className="container-page">
        <SectionHeading
          title="How It Works"
          sub="No guesswork and no surprise bills. You approve the design and price before we print."
          action={
            <Link href="/contact" className={siteButton("outline", "sm")}>
              Start with step 1 <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          }
        />
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ Icon, title, text }, i) => (
            <li key={title} className="group relative rounded-2xl bg-white p-6 shadow-card transition hover:-translate-y-1">
              <span className="absolute right-5 top-4 font-display text-4xl font-bold text-sand-200 transition group-hover:text-clay-100">0{i + 1}</span>
              <span className="grid size-12 place-items-center rounded-full bg-clay-50 text-clay-600">
                <Icon className="size-6" {...thin} aria-hidden />
              </span>
              <h3 className="mt-5 font-display text-lg font-semibold text-brand-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- industries ---------------- */
const industries = [
  { Icon: Factory, name: "Manufacturing" },
  { Icon: Hammer, name: "Construction" },
  { Icon: Fuel, name: "Oil & Gas" },
  { Icon: Flame, name: "Fire Safety" },
  { Icon: TrainFront, name: "Railways & Metro" },
  { Icon: Landmark, name: "Government / PSU" },
  { Icon: HeartPulse, name: "Hospitals" },
  { Icon: Warehouse, name: "Warehousing" },
  { Icon: Building2, name: "Offices & Malls" },
  { Icon: Ship, name: "Marine & Ports" },
];

export function Industries() {
  return (
    <section className="py-14 sm:py-16">
      <div className="container-page">
        <SectionHeading title="Industries We Serve" sub="Every industry has its own hazards and its own regulations. We know which signs each one needs." />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {industries.map(({ Icon, name }) => (
            <li key={name} className="group flex items-center gap-3 rounded-xl bg-white px-4 py-4 shadow-card transition hover:-translate-y-0.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sand text-brand-800 transition group-hover:bg-clay-50 group-hover:text-clay-600">
                <Icon className="size-5" {...thin} aria-hidden />
              </span>
              <span className="text-[13px] font-semibold text-brand-900">{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- why us + stats ---------------- */
const reasons = [
  { Icon: Factory, title: "In-house manufacturing", text: "No middlemen. Better control on quality, timelines and price." },
  { Icon: ShieldCheck, title: "Compliance ready", text: "IS 9457, ISO 7010, NBC India and Factory Act norms built in." },
  { Icon: Truck, title: "All-India shipping", text: "Safe packaging with reliable courier and transport partners." },
  { Icon: Palette, title: "Custom designs", text: "Your logo, language, size and material. Any quantity." },
  { Icon: BadgeIndianRupee, title: "Best pricing", text: "Factory-direct rates with slab discounts on bulk orders." },
  { Icon: Headphones, title: "Dedicated support", text: "Real people on call and WhatsApp, in Hindi, Marathi and English." },
];

export function WhyUs({ stats }: { stats: Stat[] }) {
  return (
    <section className="py-14 sm:py-16">
      <div className="container-page">
        <div className="overflow-hidden rounded-3xl bg-brand-900 px-6 py-12 text-white sm:px-10 lg:px-14">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:gap-14">
            <div>
              <p className="kicker !text-clay-200">Why choose us</p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-[2.4rem]">
                Safety isn&apos;t just a product we sell. It&apos;s our responsibility.
              </h2>
              {stats.length > 0 && (
                <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/10 pt-8">
                  {stats.map((s) => (
                    <div key={s.label}>
                      <dd className="font-display text-3xl font-semibold text-clay-200 sm:text-4xl">
                        <CountUp value={s.value} />
                      </dd>
                      <dt className="mt-1 text-xs uppercase tracking-[0.12em] text-white/60">{s.label}</dt>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {reasons.map(({ Icon, title, text }) => (
                <li key={title} className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10 transition hover:bg-white/10">
                  <Icon className="size-7 text-clay-200" {...thin} aria-hidden />
                  <h3 className="mt-3 font-display text-base font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-white/65">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- clients ---------------- */
export function Clients({ clients }: { clients: Client[] }) {
  if (!clients.length) return null;
  return (
    <section className="py-14">
      <div className="container-page">
        <SectionHeading title="Trusted by Leading Teams" sub="A few of the businesses that keep their sites safe with our signs." />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {clients.map((c) => (
            <li key={c.id} className="flex h-20 items-center justify-center gap-2.5 rounded-xl bg-white px-3 shadow-card">
              {c.logo_url ? (
                <SmartImage src={c.logo_url} alt={c.name} width={160} height={48} className="h-10 w-auto object-contain grayscale transition hover:grayscale-0" />
              ) : (
                <>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sand font-display text-xs font-semibold text-brand-800">{initials(c.name)}</span>
                  <span className="line-clamp-2 text-xs font-medium text-brand-900">{c.name}</span>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- testimonials ---------------- */
export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  if (!testimonials.length) return null;
  return (
    <section className="py-14 sm:py-16">
      <div className="container-page">
        <SectionHeading title="What Our Clients Say" />
        <ul className="grid gap-4 md:grid-cols-3">
          {testimonials.map((t) => (
            <li key={t.id} className="relative flex flex-col rounded-2xl bg-white p-6 shadow-card sm:p-7">
              <Quote className="absolute right-6 top-6 size-8 text-clay-100" fill="currentColor" aria-hidden />
              <div className="flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className={`size-4 ${i < t.rating ? "fill-safety-400 text-safety-400" : "text-sand-300"}`} aria-hidden />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink-700">&ldquo;{t.quote}&rdquo;</blockquote>
              <p className="mt-6 flex items-center gap-3 border-t border-sand-200 pt-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-clay-50 font-display text-xs font-semibold text-clay-700">{initials(t.name)}</span>
                <span className="text-sm">
                  <strong className="block font-semibold text-brand-900">{t.name}</strong>
                  <span className="text-xs text-ink-500">{[t.role, t.company].filter(Boolean).join(", ")}</span>
                </span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- service strip (above footer) ---------------- */
const services = [
  { Icon: Truck, title: "Pan-India Delivery", text: "Dispatch in 48–72 hrs" },
  { Icon: Award, title: "Quality Checked", text: "Every sign, every batch" },
  { Icon: ShieldCheck, title: "Standards Compliant", text: "ISO 7010 · IS 9457" },
  { Icon: Headphones, title: "Expert Support", text: "Call & WhatsApp" },
];

export function ServiceStrip() {
  return (
    <section aria-label="Our promise" className="border-t border-sand-200">
      <ul className="container-page grid grid-cols-2 gap-5 py-7 lg:grid-cols-4 lg:divide-x lg:divide-sand-200">
        {services.map(({ Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3 lg:justify-center">
            <Icon className="size-7 shrink-0 text-brand-900" {...thin} aria-hidden />
            <span>
              <strong className="block text-[13px] font-semibold text-brand-900">{title}</strong>
              <span className="block text-xs text-ink-500">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
