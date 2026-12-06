import type { SiteSettings } from "@/lib/types";
import { whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";
import { FacebookIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon, YouTubeIcon } from "@/components/ui/brand-icons";

export function SocialLinks({ settings, className, itemClassName }: { settings: SiteSettings; className?: string; itemClassName?: string }) {
  const links = [
    { href: settings.facebook_url, label: "Facebook", Icon: FacebookIcon },
    { href: settings.instagram_url, label: "Instagram", Icon: InstagramIcon },
    { href: settings.linkedin_url, label: "LinkedIn", Icon: LinkedInIcon },
    { href: settings.youtube_url, label: "YouTube", Icon: YouTubeIcon },
    { href: whatsappLink(settings.whatsapp), label: "WhatsApp", Icon: WhatsAppIcon },
  ].filter((l) => l.href);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {links.map(({ href, label, Icon }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={itemClassName}>
          <Icon className="size-4" />
        </a>
      ))}
    </div>
  );
}
