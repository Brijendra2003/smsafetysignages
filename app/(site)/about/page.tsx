import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Eye, HeartHandshake, IndianRupee, Target, Users } from "lucide-react";
import { getCategories, getClients, getSettings } from "@/lib/data/public";
import { site } from "@/lib/site";
import { CountUp } from "@/components/ui/count-up";
import { productPhotos } from "@/lib/product-photos";
import { SectionHeading } from "@/components/ui/section-heading";
import { Clients, Industries } from "@/components/home/sections";
import { CtaSection } from "@/components/site/cta-section";
import { PageHero } from "@/components/site/page-hero";
import { siteButton } from "@/components/site/site-button";

export const metadata: Metadata = {
  title: "About Us",
  description: `${site.name} is a Mumbai-based manufacturer of industrial safety signages, emergency lighting and evacuation solutions.`,
  alternates: { canonical: "/about" },
};

const thin = { strokeWidth: 1.5 } as const;

/** Photos for the "Our story" collage (placeholders until real factory/product photos are added). */
const aboutPhotos = {
  main: productPhotos["floor-wise-evacuation-plans"],
  light: productPhotos["emergency-exit-light"],
  sign: productPhotos["mandatory-signs"],
};

const values = [
  { Icon: Award, title: "Quality products", text: "Every sign is checked for colour accuracy, adhesion and finish before it leaves the factory." },
  { Icon: Users, title: "Expert team", text: "Designers, printers and installers who understand compliance as well as craft." },
  { Icon: HeartHandshake, title: "Customer first", text: "Clear quotes, honest timelines and quick support on call and WhatsApp." },
  { Icon: IndianRupee, title: "Fair pricing", text: "Factory-direct rates with no middlemen, and better slabs for bulk orders." },
];

const journey = [
  { year: "2021", title: "Founded in Mumbai", text: "Started with a small print unit making safety signs for local factories." },
  { year: "2022", title: "Exit & emergency lights", text: "Added LED exit lights and emergency lighting to the range." },
  { year: "2023", title: "Own manufacturing unit", text: "Moved to a larger unit for complete in-house production." },
  { year: "2024", title: "500+ happy customers", text: "Serving metros, banks, hotels, PSUs and construction majors across India." },
  { year: "Today", title: "Pan-India supply", text: "Bulk orders dispatched in 48–72 hours, with custom design and installation." },
];

export default async function AboutPage() {
  const [settings, categories, clients] = await Promise.all([getSettings(), getCategories(), getClients()]);
  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "About us" }]}
        eyebrow="About us"
        title="Safety Is Not Just a Product. It's Our Responsibility."
        sub={`${site.name} is a Mumbai-based manufacturer of industrial safety signages, emergency lighting and evacuation solutions, helping businesses stay safe and audit-ready since ${site.founded}.`}
      >
        <Link href="/products" className={siteButton("solid", "md", "mt-7")}>
          Explore Products <ArrowRight className="size-4" aria-hidden />
        </Link>
      </PageHero>

      <section className="py-14 sm:py-16">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Photo collage: a large photo with two smaller ones overlapping its corners */}
          <div className="relative pb-10 pr-6 sm:pb-12 sm:pr-10">
            <div className="relative aspect-[5/4] overflow-hidden rounded-3xl bg-sand">
              <Image src={aboutPhotos.main.src} alt="Floor-wise evacuation plan mounted on a wall" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" style={{ objectPosition: aboutPhotos.main.position }} />
            </div>
            <div className="absolute bottom-0 right-0 w-[42%] overflow-hidden rounded-2xl border-4 border-cream shadow-card">
              <div className="relative aspect-[4/3]">
                <Image src={aboutPhotos.light.src} alt="LED emergency exit light" fill sizes="(max-width: 1024px) 42vw, 22vw" className="object-cover" style={{ objectPosition: aboutPhotos.light.position }} />
              </div>
            </div>
            <div className="absolute -left-3 bottom-4 hidden w-[30%] overflow-hidden rounded-2xl border-4 border-cream shadow-card sm:block">
              <div className="relative aspect-square">
                <Image src={aboutPhotos.sign.src} alt="Hard hat mandatory safety sign" fill sizes="(max-width: 1024px) 30vw, 16vw" className="object-cover" style={{ objectPosition: aboutPhotos.sign.position }} />
              </div>
            </div>
            <span className="absolute left-5 top-5 rounded-full bg-white px-4 py-2 font-display text-sm font-semibold text-brand-900 shadow-card">Est. {site.founded}</span>
          </div>
          <div>
            <p className="kicker">Our story</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-brand-900 sm:text-[2.6rem] sm:leading-tight">Made in Mumbai, Trusted Across India</h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-ink-600">
              <p>
                We design and manufacture everything in-house: prohibition, mandatory and warning signs, photoluminescent escape signs, LED exit and emergency
                lights, floor-wise evacuation plans and floor marking tapes.
              </p>
              <p>
                Owning the full process, from artwork to printing, cutting and assembly, lets us control quality, keep prices fair and dispatch bulk orders in 48–72
                hours. Our signs follow ISO 7010 and IS 9457, so they are ready for fire NOC inspections and safety audits.
              </p>
              <p>Today we supply manufacturers, construction companies, banks, hotels, hospitals, metro projects and government bodies.</p>
            </div>
            <figure className="mt-7 rounded-2xl border-l-4 border-clay-600 bg-white p-5 shadow-card">
              <blockquote className="font-display text-lg font-medium text-brand-900">
                &ldquo;People deserve to find the exit in the dark, and businesses deserve signs they can trust in an audit.&rdquo;
              </blockquote>
              <figcaption className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">Founder, {site.name}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {settings.stats.length > 0 && (
        <section className="container-page">
          <dl className="grid grid-cols-2 rounded-2xl bg-white shadow-card lg:grid-cols-4 lg:divide-x lg:divide-sand-200">
            {settings.stats.map((s) => (
              <div key={s.label} className="py-8 text-center">
                <dd className="font-display text-4xl font-semibold text-clay-600">
                  <CountUp value={s.value} />
                </dd>
                <dt className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">{s.label}</dt>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="py-14 sm:py-16">
        <div className="container-page grid gap-4 md:grid-cols-2">
          {[
            { Icon: Target, title: "Our Mission", bg: "bg-tile-sage", text: "To make every workplace in India safer with signage and emergency products that are compliant, durable and easy to understand, delivered quickly and at a fair price." },
            { Icon: Eye, title: "Our Vision", bg: "bg-tile-blush", text: "To be India's most trusted name in safety signages, known for quality you can see in a blackout and service you can count on in an audit." },
          ].map(({ Icon, title, text, bg }) => (
            <div key={title} className={`rounded-2xl p-8 sm:p-10 ${bg}`}>
              <span className="grid size-14 place-items-center rounded-full bg-white text-clay-600 shadow-sm">
                <Icon className="size-7" {...thin} aria-hidden />
              </span>
              <h2 className="mt-5 font-display text-2xl font-semibold text-brand-900">{title}</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-700">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="pb-14 sm:pb-16">
        <div className="container-page">
          <SectionHeading title="Values Behind Every Sign" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ Icon, title, text }) => (
              <li key={title} className="rounded-2xl bg-white p-6 shadow-card">
                <span className="grid size-12 place-items-center rounded-full bg-clay-50 text-clay-600">
                  <Icon className="size-6" {...thin} aria-hidden />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold text-brand-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pb-14 sm:pb-16">
        <div className="container-page max-w-3xl">
          <SectionHeading align="center" title="Our Journey" />
          <ol className="relative space-y-4 border-l-2 border-sand-200 pl-8">
            {journey.map((j) => (
              <li key={j.year} className="relative rounded-2xl bg-white p-5 shadow-card">
                <span className="absolute -left-[40px] top-6 size-3.5 rounded-full bg-clay-600 ring-4 ring-cream" aria-hidden />
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-clay-600">{j.year}</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-brand-900">{j.title}</h3>
                <p className="mt-1 text-sm text-ink-600">{j.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page">
        <div className="rounded-3xl bg-sand px-6 py-12 text-center sm:px-12">
          <SectionHeading align="center" title="Compliance Built In" className="!mb-6" />
          <ul className="flex flex-wrap justify-center gap-3">
            {site.standards.map((s) => (
              <li key={s} className="rounded-full bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-brand-900 shadow-sm">
                {s}
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-6 max-w-2xl text-[15px] text-ink-600">
            Our products follow international pictogram standards and Indian colour codes, and are made to meet National Building Code and Factory Act requirements
            for fire and workplace safety.
          </p>
        </div>
      </section>

      <Industries />
      <Clients clients={clients} />
      <CtaSection settings={settings} categories={categories} />
    </>
  );
}
