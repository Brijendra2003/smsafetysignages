import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, Inbox, Search, TriangleAlert } from "lucide-react";
import { PAGE_SIZE } from "@/lib/types";
import { cn, titleCase } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeletons";

export const adminInput =
  "h-10 w-full rounded-lg border border-ink-200 bg-white px-3 text-sm text-brand-900 outline-none transition placeholder:text-ink-400 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 aria-[invalid=true]:border-rose-500";

export function PageHeader({ title, sub, actions, back }: { title: string; sub?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6">
      {back && (
        <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-ink-500 hover:text-brand-900">
          <ChevronLeft className="size-4" /> {back.label}
        </Link>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-brand-900">{title}</h1>
          {sub && <p className="mt-1 text-sm text-ink-500">{sub}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function Card({ title, actions, children, className, padded = true }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; padded?: boolean }) {
  return (
    <section className={cn("rounded-2xl border border-ink-200 bg-white", className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-ink-100 px-5 py-3.5">
          {title && <h2 className="font-display text-sm font-bold text-brand-900">{title}</h2>}
          {actions}
        </header>
      )}
      <div className={cn(padded && "p-5")}>{children}</div>
    </section>
  );
}

const badgeTones: Record<string, string> = {
  new: "bg-accent-100 text-accent-800",
  contacted: "bg-brand-100 text-brand-700",
  quoted: "bg-safety-300/40 text-brand-900",
  converted: "bg-success-100 text-success-700",
  lost: "bg-ink-200 text-ink-600",
  pending: "bg-accent-100 text-accent-800",
  confirmed: "bg-brand-100 text-brand-700",
  in_production: "bg-safety-300/40 text-brand-900",
  dispatched: "bg-sky-100 text-sky-800",
  delivered: "bg-success-100 text-success-700",
  cancelled: "bg-rose-100 text-rose-700",
  unpaid: "bg-rose-100 text-rose-700",
  partial: "bg-safety-300/40 text-brand-900",
  paid: "bg-success-100 text-success-700",
  refunded: "bg-ink-200 text-ink-600",
  active: "bg-success-100 text-success-700",
  hidden: "bg-ink-200 text-ink-600",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", badgeTones[status] ?? "bg-ink-100 text-ink-600")}>
      {titleCase(status)}
    </span>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <Inbox className="size-10 text-ink-300" aria-hidden />
      <h3 className="mt-3 font-display font-bold text-brand-900">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-ink-500">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Field({ label, error, hint, children, className }: { label: string; error?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[13px] font-semibold text-brand-900">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs font-medium text-rose-600">{error}</span> : hint && <span className="mt-1 block text-xs text-ink-500">{hint}</span>}
    </label>
  );
}

export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3 [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wider [&_th]:text-ink-500 [&_thead]:bg-ink-50 [&_tbody_tr]:border-t [&_tbody_tr]:border-ink-100 [&_tbody_tr:hover]:bg-canvas">
          {children}
        </table>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 8, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div role="status" aria-label="Loading" className="overflow-hidden rounded-2xl border border-ink-200 bg-white">
      <div className="h-11 bg-ink-50" />
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex gap-4 border-t border-ink-100 px-4 py-3.5">
          {Array.from({ length: cols }, (_, c) => (
            <Skeleton key={c} className={cn("h-4", c === 0 ? "w-1/4" : "flex-1")} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function StatCard({ label, value, hint, icon, tone = "brand" }: { label: string; value: ReactNode; hint?: ReactNode; icon: ReactNode; tone?: "brand" | "accent" | "success" | "rose" }) {
  const tones = {
    brand: "bg-brand-50 text-brand-800",
    accent: "bg-accent-50 text-accent-600",
    success: "bg-success-50 text-success-700",
    rose: "bg-rose-50 text-rose-600",
  };
  return (
    <div className="rounded-2xl border border-ink-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-ink-500">{label}</p>
        <span className={cn("grid size-10 place-items-center rounded-xl", tones[tone])}>{icon}</span>
      </div>
      <p className="mt-2 font-display text-2xl font-extrabold text-brand-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

/** GET form that keeps filters in the URL query string. */
export function FilterBar({ action, q, children }: { action: string; q?: string; children?: ReactNode }) {
  return (
    <form action={action} className="mb-4 flex flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
        <input name="q" defaultValue={q} placeholder="Search…" className={cn(adminInput, "pl-9")} aria-label="Search" />
      </div>
      {children}
      <button className="h-10 rounded-lg bg-brand-900 px-4 text-sm font-semibold text-white hover:bg-brand-800">Filter</button>
    </form>
  );
}

export function FilterSelect({ name, value, options, placeholder }: { name: string; value?: string; options: readonly (string | { value: string; label: string })[]; placeholder: string }) {
  return (
    <select name={name} defaultValue={value ?? ""} className={cn(adminInput, "sm:w-44")} aria-label={placeholder}>
      <option value="">{placeholder}</option>
      {options.map((o) => {
        const opt = typeof o === "string" ? { value: o, label: titleCase(o) } : o;
        return (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        );
      })}
    </select>
  );
}

export function Pagination({ page, total, basePath, params }: { page: number; total: number; basePath: string; params: Record<string, string | undefined> }) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (pages <= 1) return <p className="mt-3 text-xs text-ink-500">{total} record{total === 1 ? "" : "s"}</p>;
  const href = (p: number) => {
    const qs = new URLSearchParams(Object.entries({ ...params, page: String(p) }).filter(([, v]) => v) as [string, string][]);
    return `${basePath}?${qs}`;
  };
  const link = "inline-flex h-9 items-center gap-1 rounded-lg border border-ink-200 bg-white px-3 text-sm font-medium hover:bg-ink-50";
  return (
    <div className="mt-4 flex items-center justify-between gap-3 text-sm">
      <p className="text-ink-500">
        Page {page} of {pages} · {total} records
      </p>
      <div className="flex gap-2">
        {page > 1 && (
          <Link href={href(page - 1)} className={link}>
            <ChevronLeft className="size-4" /> Prev
          </Link>
        )}
        {page < pages && (
          <Link href={href(page + 1)} className={link}>
            Next <ChevronRight className="size-4" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function SetupNotice({ what }: { what: string }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-safety-400 bg-safety-300/20 p-5 text-sm text-brand-900">
      <TriangleAlert className="size-5 shrink-0 text-safety-500" aria-hidden />
      <div>
        <p className="font-bold">{what} is not configured yet</p>
        <p className="mt-1 text-ink-600">
          Add the environment variables from <code className="rounded bg-white px-1">.env.example</code> to <code className="rounded bg-white px-1">.env.local</code>, run{" "}
          <code className="rounded bg-white px-1">supabase/schema.sql</code> in the Supabase SQL editor, then restart the server.
        </p>
      </div>
    </div>
  );
}

export function pageParam(v: string | string[] | undefined) {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

export function strParam(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}
