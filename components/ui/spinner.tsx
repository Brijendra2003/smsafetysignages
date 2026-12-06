import { cn } from "@/lib/utils";
import { RunningMan } from "./sign-art";

/** Small circular spinner for buttons and inline waits. */
export function Spinner({ className, label = "Loading" }: { className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 animate-spin", className)} role="status" aria-label={label}>
      <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Brand loader: an exit-sign running man on a running track, with a sliding tricolor bar.
 * Used for full-section waits (route loading, slow data).
 */
export function SignLoader({ label = "Loading…", className }: { label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn("flex flex-col items-center gap-4 text-center", className)}>
      <div className="relative grid size-16 place-items-center rounded-2xl bg-success-600 shadow-lift">
        <RunningMan className="anim-run size-10 text-white" />
      </div>
      <div className="h-1.5 w-40 overflow-hidden rounded-full bg-ink-200">
        <div className="anim-progress tricolor-line h-full w-full origin-left rounded-full" />
      </div>
      <p className="text-sm font-medium text-ink-500">{label}</p>
    </div>
  );
}
