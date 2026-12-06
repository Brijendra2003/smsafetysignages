import Link from "next/link";
import { cacheLife } from "next/cache";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Category, SiteSettings } from "@/lib/types";
import { site, telLink } from "@/lib/site";
import { Logo } from "./logo";
import { QuickEnquiry } from "./quick-enquiry";
import { SocialLinks } from "./social-links";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const heading = "mb-4 font-display text-[15px] font-semibold text-brand-900";
const link = "text-sm text-ink-600 transition hover:text-clay-600";

/** Light footer from the reference: brand + socials, link columns, enquiry box, then a slim bottom bar. */
export function Footer({ settings, categories }: { settings: SiteSettings; categories: Category[] }) {
  return (
    <footer className="border-t border-sand-200 bg-cream text-ink-600">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.9fr_1fr_1.35fr] lg:gap-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">Manufacturers of emergency exit lights and safety signages. {site.tagline}.</p>
          <SocialLinks
            settings={settings}
            className="mt-5 gap-2"
            itemClassName="grid size-9 place-items-center rounded-full bg-white text-brand-900 shadow-sm transition hover:bg-clay-600 hover:text-white"
          />
        </div>

        <div>
          <h3 className={heading}>Company</h3>
          <ul className="space-y-2.5">
            {[...site.nav, { href: "/quote", label: "Quote Basket" }].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={heading}>Products</h3>
          <ul className="space-y-2.5">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/products?category=${c.slug}`} className={link}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={heading}>Get in Touch</h3>
          <ul className="space-y-3 text-sm">
            <li>
              <a href={telLink(settings.phone)} className="flex items-start gap-2 hover:text-clay-600">
                <Phone className="mt-0.5 size-3.5 shrink-0 text-clay-600" aria-hidden /> {settings.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className="flex items-start gap-2 break-all hover:text-clay-600">
                <Mail className="mt-0.5 size-3.5 shrink-0 text-clay-600" aria-hidden /> {settings.email}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-clay-600" aria-hidden /> {settings.address}
            </li>
          </ul>
        </div>

        <div>
          <h3 className={heading}>Quick Enquiry</h3>
          <p className="text-sm">Tell us what you need and chat with our team on WhatsApp. {settings.hours}.</p>
          <QuickEnquiry whatsapp={settings.whatsapp} />
        </div>
      </div>

      <div className="border-t border-sand-200">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs sm:flex-row">
          <p>
            © <CurrentYear /> {site.legalName}. All rights reserved.
          </p>
          <ul className="flex flex-wrap justify-center gap-2" aria-label="Standards">
            {site.standards.map((s) => (
              <li key={s} className="rounded-[4px] border border-sand-300 bg-white px-2 py-1 text-[10px] font-bold tracking-wide text-brand-900">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
