"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CheckCircle2, X } from "lucide-react";
import type { QuoteItem } from "@/lib/types";

const STORAGE_KEY = "sm-quote-v1";

type QuoteContextValue = {
  items: QuoteItem[];
  count: number;
  ready: boolean;
  add: (item: Omit<QuoteItem, "quantity">, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const QuoteContext = createContext<QuoteContextValue | null>(null);

function read(): QuoteItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.slice(0, 50) : [];
  } catch {
    return [];
  }
}

function write(items: QuoteItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage blocked (private mode): the basket still works for this page view.
  }
}

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage after mount
    setItems(read());
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setItems(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const update = useCallback((fn: (prev: QuoteItem[]) => QuoteItem[]) => {
    setItems((prev) => {
      const next = fn(prev);
      write(next);
      return next;
    });
  }, []);

  const value = useMemo<QuoteContextValue>(
    () => ({
      items,
      ready,
      count: items.length,
      add: (item, quantity = 1) => {
        update((prev) => {
          const existing = prev.find((i) => i.product_id === item.product_id);
          if (existing) return prev.map((i) => (i.product_id === item.product_id ? { ...i, quantity: i.quantity + quantity } : i));
          return [...prev, { ...item, quantity }].slice(0, 50);
        });
        setToast(item.name);
      },
      setQuantity: (id, quantity) =>
        update((prev) => prev.map((i) => (i.product_id === id ? { ...i, quantity: Math.max(1, Math.min(100000, quantity)) } : i))),
      remove: (id) => update((prev) => prev.filter((i) => i.product_id !== id)),
      clear: () => update(() => []),
    }),
    [items, ready, update],
  );

  return (
    <QuoteContext value={value}>
      {children}
      {toast && (
        <div
          role="status"
          className="anim-pop fixed inset-x-4 bottom-24 z-[60] mx-auto flex max-w-sm items-center gap-3 rounded-xl bg-brand-900 p-3 pr-2 text-white shadow-lift sm:bottom-6"
        >
          <CheckCircle2 className="size-5 shrink-0 text-success-400" aria-hidden />
          <p className="min-w-0 flex-1 text-sm">
            <span className="line-clamp-1 font-semibold">{toast}</span>
            <span className="text-white/70">added to your quote basket</span>
          </p>
          <Link href="/quote" className="rounded-md bg-clay-600 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider hover:bg-clay-700">
            View
          </Link>
          <button onClick={() => setToast(null)} className="rounded-md p-1 text-white/60 hover:text-white" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>
      )}
    </QuoteContext>
  );
}

export function useQuote() {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error("useQuote must be used inside <QuoteProvider>");
  return ctx;
}
