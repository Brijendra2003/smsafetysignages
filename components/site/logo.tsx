import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Header logo. The PNG has an off-white background, so multiply blends it into white surfaces. */
export function Logo({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <Link href="/" aria-label={`${site.name} home`} className={cn("inline-flex shrink-0 items-center", className)}>
      <Image
        src="/brand/logo-horizontal.png"
        alt={site.name}
        width={476}
        height={122}
        priority={priority}
        className="h-11 w-auto mix-blend-multiply sm:h-12"
      />
    </Link>
  );
}

export function LogoDark({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label={`${site.name} home`} className={cn("inline-block", className)}>
      <Image src="/brand/logo-dark.png" alt={site.name} width={430} height={202} className="h-20 w-auto" />
    </Link>
  );
}
