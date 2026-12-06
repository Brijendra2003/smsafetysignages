"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ArrowRight, ChevronDown, ClipboardList, Menu, Phone, Search, X } from "lucide-react";
import { site, telLink, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { Logo } from "./logo";
import { useQuote } from "./quote-provider";
import { siteButton } from "./site-button";

type Props = { phone: string; whatsapp: string; categories: { slug: string; name: string }[] };

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

const iconBtn = "relative grid size-10 place-items-center rounded-full text-brand-900 transition hover:bg-sand hover:text-clay-600";

export function Header({ phone, whatsapp, categories }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const { count, ready } = useQuote();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const [searching, startSearch] = useTransition();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close menus after navigation
    setOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    startSearch(() => router.push(term ? `/products?q=${encodeURIComponent(term)}` : "/products"));
  };

  return (
    <header className="sticky top-0 z-50 border-b border-sand-200/80 bg-cream/90 backdrop-blur-md">
      <div className="container-page flex h-[72px] items-center gap-6">
        <Logo priority />

        <nav aria-label="Main" className="mx-auto hidden items-center gap-8 lg:flex">
          {site.nav.map((item) => {
            const active = isActive(pathname, item.href);
            const hasMenu = item.href === "/products";
            return (
              <div key={item.href} className="group relative">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1 py-6 text-[14px] font-medium transition-colors",
                    active ? "text-clay-600" : "text-brand-900 hover:text-clay-600",
                  )}
                >
                  {item.label}
                  {hasMenu && <ChevronDown className="size-3.5 transition group-hover:rotate-180" aria-hidden />}
                </Link>
                <span className={cn("absolute bottom-4 left-0 h-0.5 w-full origin-left rounded-full bg-clay-600 transition-transform", active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")} />
                {hasMenu && (
                  <div className="invisible absolute left-1/2 top-full w-64 -translate-x-1/2 translate-y-1 rounded-xl border border-sand-200 bg-white p-2 opacity-0 shadow-card transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    {categories.map((c) => (
                      <Link key={c.slug} href={`/products?category=${c.slug}`} className="block rounded-lg px-4 py-2.5 text-sm text-brand-900 hover:bg-sand hover:text-clay-600">
                        {c.name}
                      </Link>
                    ))}
                    <Link href="/products" className="mt-1 flex items-center gap-1.5 border-t border-sand-200 px-4 pb-1.5 pt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-clay-600">
                      View all products <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <button onClick={() => setSearchOpen((v) => !v)} className={iconBtn} aria-label="Search products" aria-expanded={searchOpen}>
            <Search className="size-[19px]" strokeWidth={1.7} />
          </button>
          <a href={telLink(phone)} className={iconBtn} aria-label={`Call ${phone}`}>
            <Phone className="size-[19px]" strokeWidth={1.7} />
          </a>
          <Link href="/quote" className={iconBtn} aria-label={`Quote basket, ${count} items`}>
            <ClipboardList className="size-[19px]" strokeWidth={1.7} />
            {ready && count > 0 && (
              <span className="anim-pop absolute right-0.5 top-0.5 grid size-[18px] place-items-center rounded-full bg-clay-600 text-[10px] font-bold text-white">{count}</span>
            )}
          </Link>
          <button onClick={() => setOpen(true)} className={cn(iconBtn, "lg:hidden")} aria-label="Open menu" aria-expanded={open}>
            <Menu className="size-6" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="anim-pop border-t border-sand-200 bg-cream">
          <form onSubmit={submitSearch} className="container-page flex gap-2 py-3" role="search">
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search exit lights, glow signs, tapes…"
              className="h-11 flex-1 rounded-md border border-sand-300 bg-white px-4 text-sm outline-none focus:border-clay-500 focus:ring-2 focus:ring-clay-500/15"
              aria-label="Search products"
            />
            <button className={siteButton("solid", "md")} disabled={searching}>
              {searching ? <Spinner /> : <Search className="size-4" />}
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>
        </div>
      )}

      {/* Mobile drawer */}
      <div className={cn("fixed inset-0 z-[70] lg:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
        <div className={cn("absolute inset-0 bg-brand-950/50 transition-opacity", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <div className={cn("absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col bg-cream transition-transform duration-300", open ? "translate-x-0" : "translate-x-full")}>
          <div className="flex items-center justify-between border-b border-sand-200 p-4">
            <Logo />
            <button onClick={() => setOpen(false)} className={iconBtn} aria-label="Close menu">
              <X className="size-5" />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex flex-col p-3">
            {[...site.nav, { href: "/quote", label: `Quote Basket${count ? ` (${count})` : ""}` }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-4 py-3.5 text-[15px] font-medium",
                  isActive(pathname, item.href) ? "bg-clay-50 text-clay-600" : "text-brand-900 hover:bg-sand",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto space-y-2 border-t border-sand-200 p-4">
            <a href={telLink(phone)} className={siteButton("solid", "md", "w-full")}>
              <Phone className="size-4" /> Call {phone}
            </a>
            <a href={whatsappLink(whatsapp)} target="_blank" rel="noopener noreferrer" className={siteButton("whatsapp", "md", "w-full")}>
              <WhatsAppIcon className="size-4" /> WhatsApp us
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
