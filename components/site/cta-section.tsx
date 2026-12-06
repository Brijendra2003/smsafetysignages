import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Category, SiteSettings } from "@/lib/types";
import { telLink, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { LeadForm } from "./lead-form";
import { siteButton } from "./site-button";

/** Rounded split block: navy contact panel on the left, enquiry form on the right. */
export function CtaSection({ settings, categories, source = "home" }: { settings: SiteSettings; categories: Category[]; source?: "home" | "contact" }) {
  const contacts = [
    { Icon: Phone, label: settings.phone, href: telLink(settings.phone) },
    { Icon: Mail, label: settings.email, href: `mailto:${settings.email}` },
    { Icon: MapPin, label: settings.address },
    { Icon: Clock, label: settings.hours },
  ];
  return (
    <section className="py-14 sm:py-16" id="quote">
      <div className="container-page">
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-card lg:grid-cols-[1fr_1.3fr]">
          <div className="relative overflow-hidden bg-brand-900 px-8 py-12 text-white sm:px-12">
            <span className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-clay-600/25" aria-hidden />
            <span className="pointer-events-none absolute -bottom-10 -right-10 size-40 rounded-full bg-clay-600/30" aria-hidden />
            <div className="relative">
              <p className="kicker !text-clay-200">Free quotation</p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-[2.4rem]">Ready to Make Your Workplace Safer?</h2>
              <p className="mt-4 max-w-sm text-white/75">Tell us what you need and we&apos;ll call you back with options and a clear price, usually the same day.</p>
              <ul className="mt-8 space-y-3.5 text-sm">
                {contacts.map(({ Icon, label, href }) => (
                  <li key={label} className="flex items-start gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10">
                      <Icon className="size-4 text-clay-200" aria-hidden />
                    </span>
                    {href ? (
                      <a href={href} className="mt-1.5 break-all hover:underline">
                        {label}
                      </a>
                    ) : (
                      <span className="mt-1.5">{label}</span>
                    )}
                  </li>
                ))}
              </ul>
              <a
                href={whatsappLink(settings.whatsapp, "Hi SM Safety, here is my list of signs for a quotation:")}
                target="_blank"
                rel="noopener noreferrer"
                className={siteButton("light", "md", "mt-8")}
              >
                <WhatsAppIcon className="size-4 text-whatsapp-dark" /> Send list on WhatsApp
              </a>
            </div>
          </div>
          <div className="p-6 sm:p-10">
            <h3 className="font-display text-2xl font-semibold text-brand-900">Request a Call Back</h3>
            <p className="mb-6 mt-1 text-sm text-ink-500">Takes less than a minute.</p>
            <LeadForm source={source} subjects={categories.map((c) => c.name)} />
          </div>
        </div>
      </div>
    </section>
  );
}
