import { Truck } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { SocialLinks } from "./social-links";

/** Slim navy announcement strip (message managed from the admin settings). */
export function TopBar({ settings }: { settings: SiteSettings }) {
  if (!settings.announcement) return null;
  return (
    <div className="bg-brand-900 text-white/90">
      <div className="container-page flex h-8 items-center justify-center gap-4 text-[11px] tracking-wide sm:justify-between">
        <p className="flex min-w-0 items-center gap-2">
          <Truck className="size-3.5 shrink-0 text-clay-200" strokeWidth={1.75} aria-hidden />
          <span className="truncate">{settings.announcement}</span>
        </p>
        <SocialLinks settings={settings} className="hidden gap-4 sm:flex" itemClassName="opacity-80 transition hover:opacity-100" />
      </div>
    </div>
  );
}
