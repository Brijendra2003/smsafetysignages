import { cldUrl, cn } from "@/lib/utils";
import { photoFor } from "@/lib/product-photos";
import { SignArt, type SignVariant } from "./sign-art";
import { SmartImage } from "./smart-image";

const RULES: Array<[RegExp, SignVariant]> = [
  [/twin|beam/, "twin-light"],
  [/exit-light|bulkhead|emergency-light|exit-lights/, "exit-light"],
  [/glow|photolum|wayfinding/, "glow"],
  [/fire-exit|door/, "fire-exit"],
  [/fire|extinguish|hydrant/, "fire"],
  [/prohibit|no-smok/, "prohibition"],
  [/warning|danger|hazard-sign|voltage/, "warning"],
  [/mandatory|ppe|helmet/, "mandatory"],
  [/direction|arrow/, "direction"],
  [/assembly/, "assembly"],
  [/evacuation|plan/, "evacuation"],
  [/anti-skid|anti-slip/, "anti-skid"],
  [/tape|marking/, "tape"],
  [/safety-signages/, "warning"],
];

const TINTS: Partial<Record<SignVariant, string>> = {
  exit: "bg-success-50",
  "exit-light": "bg-success-50",
  "twin-light": "bg-brand-50",
  prohibition: "bg-rose-50",
  warning: "bg-safety-300/25",
  mandatory: "bg-brand-50",
  direction: "bg-success-50",
  glow: "bg-brand-900",
  fire: "bg-rose-50",
  "fire-exit": "bg-success-50",
  evacuation: "bg-ink-100",
  assembly: "bg-success-50",
  tape: "bg-accent-50",
  "anti-skid": "bg-ink-100",
};

export function signVariantFor(...keys: Array<string | null | undefined>): SignVariant {
  const hay = keys.filter(Boolean).join(" ").toLowerCase();
  return RULES.find(([re]) => re.test(hay))?.[1] ?? "exit";
}

export function signTint(variant: SignVariant) {
  return TINTS[variant] ?? "bg-ink-100";
}

type Props = {
  name: string;
  slug: string;
  categorySlug?: string | null;
  image?: string | null;
  sizes?: string;
  priority?: boolean;
  className?: string;
  /**
   * What to show when the product has no uploaded image:
   * "art" draws sign artwork (admin panel), "photo" uses a stock photo of that product type (public website).
   */
  fallback?: "art" | "photo";
};

/** Uploaded product photo when one exists, otherwise a stock photo or generated sign artwork. */
export function ProductVisual({ name, slug, categorySlug, image, sizes = "(max-width: 768px) 50vw, 25vw", priority, className, fallback = "art" }: Props) {
  if (image) {
    return (
      <SmartImage
        src={cldUrl(image, 800)}
        alt={name}
        fill
        sizes={sizes}
        preload={priority}
        className="object-contain p-3"
        wrapperClassName={cn("bg-white", className)}
      />
    );
  }
  if (fallback === "photo") {
    const photo = photoFor(slug, categorySlug);
    return (
      <SmartImage
        src={photo.src}
        alt={name}
        fill
        sizes={sizes}
        preload={priority}
        className="object-cover"
        style={{ objectPosition: photo.position }}
        wrapperClassName={cn("bg-sand", className)}
      />
    );
  }
  const variant = signVariantFor(slug, categorySlug);
  return (
    <div className={cn("grid place-items-center p-[8%]", signTint(variant), className)}>
      <SignArt variant={variant} label={undefined} className="max-h-full drop-shadow-sm" />
      <span className="sr-only">{name}</span>
    </div>
  );
}
