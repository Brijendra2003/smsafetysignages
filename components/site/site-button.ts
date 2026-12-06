import { cn } from "@/lib/utils";

type Variant = "solid" | "outline" | "light" | "accent" | "dark" | "whatsapp";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  solid: "bg-clay-600 text-white shadow-clay hover:bg-clay-700",
  accent: "bg-clay-600 text-white shadow-clay hover:bg-clay-700",
  outline: "border border-brand-900/80 bg-white text-brand-900 hover:bg-brand-900 hover:text-white",
  light: "bg-white text-brand-900 hover:bg-sand",
  dark: "bg-brand-900 text-white hover:bg-brand-800",
  whatsapp: "bg-whatsapp text-white hover:bg-whatsapp-dark",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[11px]",
  md: "h-11 px-6 text-xs",
  lg: "h-12 px-7 text-[13px]",
};

/** Website buttons: small radius, uppercase, tracked, terracotta by default (reference design). */
export function siteButton(variant: Variant = "solid", size: Size = "md", className?: string) {
  return cn(
    "inline-flex select-none items-center justify-center gap-2 rounded-md font-semibold uppercase tracking-[0.1em] transition duration-200 disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay-500",
    variants[variant],
    sizes[size],
    className,
  );
}
