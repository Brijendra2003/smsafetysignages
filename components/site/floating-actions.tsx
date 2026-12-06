import Link from "next/link";
import { ClipboardList, Phone } from "lucide-react";
import { telLink, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

export function WhatsAppFab({ whatsapp }: { whatsapp: string }) {
  return (
    <a
      href={whatsappLink(whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="anim-pulse-ring fixed bottom-6 right-6 z-40 hidden size-14 place-items-center rounded-full bg-whatsapp text-white shadow-lift transition hover:scale-105 sm:grid"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}

/** Bottom action bar on phones: the three things a site visitor actually wants to do. */
export function MobileActionBar({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  return (
    <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-sand-200 bg-cream pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgb(15_27_45/0.08)] sm:hidden">
      <a href={telLink(phone)} className="flex flex-col items-center gap-0.5 py-2.5 text-xs font-semibold text-brand-900">
        <Phone className="size-5" /> Call
      </a>
      <a href={whatsappLink(whatsapp)} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-0.5 py-2.5 text-xs font-semibold text-whatsapp-dark">
        <WhatsAppIcon className="size-5" /> WhatsApp
      </a>
      <Link href="/contact" className="flex flex-col items-center gap-0.5 bg-clay-600 py-2.5 text-xs font-semibold text-white">
        <ClipboardList className="size-5" /> Get Quote
      </Link>
    </nav>
  );
}
