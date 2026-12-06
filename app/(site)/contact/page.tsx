import type { Metadata } from "next";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { getCategories, getSettings } from "@/lib/data/public";
import { telLink, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { Faq } from "@/components/site/faq";
import { LeadForm } from "@/components/site/lead-form";
import { PageHero } from "@/components/site/page-hero";
import { siteButton } from "@/components/site/site-button";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get a free quotation for safety signages, exit lights, glow signs and evacuation plans. Call, WhatsApp or send an enquiry.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const channels = [
    { Icon: Phone, title: "Call Us", value: settings.phone, note: settings.hours, href: telLink(settings.phone) },
    { Icon: WhatsAppIcon, title: "WhatsApp", value: "Chat with our team", note: "Send photos, lists or floor plans", href: whatsappLink(settings.whatsapp), external: true },
    { Icon: Mail, title: "Email", value: settings.email, note: "We reply within one working day", href: `mailto:${settings.email}` },
  ];
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(settings.map_query || settings.address)}`;

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Contact us" }]}
        eyebrow="Contact us"
        title="Let's Make Your Site Safer"
        sub="Share your requirement and we'll get back with options and a clear quotation, usually the same day. Prefer to talk? Call or WhatsApp us directly."
      />

      {/* Channel cards overlap the banner, like the feature strip on the home page */}
      <section className="container-page relative z-10 -mt-8">
        <ul className="mx-3 grid divide-y sm:mx-8 divide-sand-200 rounded-2xl bg-white shadow-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {channels.map(({ Icon, title, value, note, href, external }) => (
            <li key={title}>
              <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })} className="group flex items-center gap-4 p-5 sm:justify-center">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-clay-50 text-clay-600 transition group-hover:bg-clay-600 group-hover:text-white">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">{title}</span>
                  <span className="block break-all text-sm font-semibold text-brand-900 group-hover:text-clay-600">{value}</span>
                  <span className="block text-xs text-ink-500">{note}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page grid gap-8 py-12 sm:py-14 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl bg-white p-6 shadow-card sm:p-10">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-brand-900 sm:text-3xl">Tell Us What You Need</h2>
          <p className="mb-6 mt-1 text-sm text-ink-500">The more detail you share, the more accurate our quote.</p>
          <LeadForm source="contact" submitLabel="Send enquiry" showCity subjects={categories.map((c) => c.name)} />
        </div>
        <aside className="space-y-5">
          <div className="rounded-2xl bg-white p-6 shadow-card">
            <h3 className="flex items-center gap-2 font-display text-[15px] font-semibold text-brand-900">
              <MapPin className="size-4 text-clay-600" aria-hidden /> Factory & Office
            </h3>
            <p className="mt-2 text-sm text-ink-600">{settings.address}</p>
            <h3 className="mt-6 flex items-center gap-2 font-display text-[15px] font-semibold text-brand-900">
              <Clock className="size-4 text-clay-600" aria-hidden /> Working Hours
            </h3>
            <p className="mt-2 text-sm text-ink-600">{settings.hours}</p>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={siteButton("outline", "sm", "mt-6")}>
              <Navigation className="size-3.5" aria-hidden /> Get Directions
            </a>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-clay-600 p-6 text-white">
            <span className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-white/10" aria-hidden />
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/80">Urgent requirement?</p>
            <h3 className="mt-3 font-display text-2xl font-semibold">Site audit tomorrow?</h3>
            <p className="mt-2 text-sm text-white/80">Call us now and we&apos;ll prioritise your order.</p>
            <a href={telLink(settings.phone)} className={siteButton("light", "md", "mt-5")}>
              <Phone className="size-4" aria-hidden /> {settings.phone}
            </a>
          </div>
        </aside>
      </section>

      <Faq />
    </>
  );
}
