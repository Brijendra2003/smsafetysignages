import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Bold sans section title. Left-aligned with an optional action on the right ("View all"),
 * as in the reference design; pass align="center" for standalone sections.
 */
export function SectionHeading({
  eyebrow,
  title,
  sub,
  action,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: ReactNode;
  align?: "center" | "left";
  action?: ReactNode;
  className?: string;
}) {
  const center = align === "center";
  return (
    <div className={cn("mb-8 flex flex-col gap-4 sm:mb-10", center ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className={cn(center && "flex flex-col items-center")}>
        {eyebrow && <p className="kicker mb-2">{eyebrow}</p>}
        <h2 className="font-display text-2xl font-semibold tracking-tight text-brand-900 sm:text-[2rem]">{title}</h2>
        {sub && <p className={cn("mt-2 max-w-2xl text-sm text-ink-500 sm:text-[15px]", center && "mx-auto")}>{sub}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** The outlined "VIEW ALL →" button from the reference. */
export const viewAllClass =
  "inline-flex h-10 items-center gap-2 rounded-md border border-brand-900/70 bg-white px-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-900 transition hover:bg-brand-900 hover:text-white";
