"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Building2,
  ExternalLink,
  FolderTree,
  GalleryHorizontal,
  Inbox,
  LayoutDashboard,
  Menu,
  MessageSquareQuote,
  Package,
  Settings,
  ShoppingCart,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; Icon: typeof Inbox; exact?: boolean; badge?: keyof Counts };

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "Sales",
    items: [
      { href: "/admin", label: "Dashboard", Icon: LayoutDashboard, exact: true },
      { href: "/admin/leads", label: "Leads", Icon: Inbox, badge: "newLeads" },
      { href: "/admin/orders", label: "Orders", Icon: ShoppingCart, badge: "openOrders" },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { href: "/admin/products", label: "Products", Icon: Package },
      { href: "/admin/categories", label: "Categories", Icon: FolderTree },
    ],
  },
  {
    label: "Website",
    items: [
      { href: "/admin/hero", label: "Hero Slides", Icon: GalleryHorizontal },
      { href: "/admin/clients", label: "Clients", Icon: Building2 },
      { href: "/admin/testimonials", label: "Testimonials", Icon: MessageSquareQuote },
      { href: "/admin/settings", label: "Settings", Icon: Settings },
    ],
  },
];

type Counts = { newLeads: number; openOrders: number };

type Props = { counts?: Counts; footer?: ReactNode };

export function Sidebar(props: Props) {
  return <SidebarView {...props} pathname={usePathname()} />;
}

/** Hook-free view, so it can also render as the static Suspense fallback (no active link yet). */
export function SidebarView({ counts, footer, pathname }: Props & { pathname: string | null }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close drawer after navigation
    setOpen(false);
  }, [pathname]);

  const nav = (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label="Admin">
      {groups.map((g) => (
        <div key={g.label}>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-white/40">{g.label}</p>
          <ul className="mt-2 space-y-0.5">
            {g.items.map(({ href, label, Icon, exact, badge }) => {
              const active = exact ? pathname === href : pathname?.startsWith(href);
              const n = badge && counts ? counts[badge] : 0;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                      active ? "bg-accent-500 text-white shadow-cta" : "text-white/75 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <Icon className="size-[18px]" aria-hidden />
                    <span className="flex-1">{label}</span>
                    {n > 0 && <span className={cn("rounded-full px-2 text-xs font-bold", active ? "bg-white text-accent-600" : "bg-rose-600 text-white")}>{n}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <a href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/60 hover:bg-white/10 hover:text-white">
        <ExternalLink className="size-[18px]" aria-hidden /> View website
      </a>
    </nav>
  );

  const brand = (
    <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
      <Image src="/brand/logo-dark.png" alt="SM Safety & Signages" width={430} height={202} className="h-12 w-auto" priority />
      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-300">Admin</span>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="no-print sticky top-0 z-40 flex h-14 items-center justify-between bg-brand-950 px-4 lg:hidden">
        <Image src="/brand/logo-dark.png" alt="SM Safety & Signages" width={430} height={202} className="h-9 w-auto" />
        <button onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-lg text-white hover:bg-white/10" aria-label="Open menu">
          <Menu className="size-5" />
        </button>
      </div>

      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-brand-950 lg:flex">
        {brand}
        {nav}
        {footer}
      </aside>

      <div className={cn("no-print fixed inset-0 z-50 lg:hidden", open ? "visible" : "invisible")}>
        <div className={cn("absolute inset-0 bg-black/50 transition-opacity", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <aside className={cn("absolute inset-y-0 left-0 flex w-72 flex-col bg-brand-950 transition-transform", open ? "translate-x-0" : "-translate-x-full")}>
          <button onClick={() => setOpen(false)} className="absolute right-3 top-4 rounded-lg p-2 text-white/70 hover:bg-white/10" aria-label="Close menu">
            <X className="size-5" />
          </button>
          {brand}
          {nav}
          {footer}
        </aside>
      </div>
    </>
  );
}
