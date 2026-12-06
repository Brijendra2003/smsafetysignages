"use client";

import { useEffect, useState } from "react";
import { WifiOff, Wifi, X } from "lucide-react";

type Connection = { effectiveType?: string; saveData?: boolean; addEventListener?: (t: string, f: () => void) => void; removeEventListener?: (t: string, f: () => void) => void };

/** Tells visitors when they are offline or on a slow connection, so a slow page never looks broken. */
export function NetworkStatus() {
  const [offline, setOffline] = useState(false);
  const [slow, setSlow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: Connection }).connection;
    const sync = () => {
      setOffline(!navigator.onLine);
      setSlow(Boolean(conn && (conn.saveData || /(^|-)2g$|^3g$/.test(conn.effectiveType ?? ""))));
    };
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    conn?.addEventListener?.("change", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
      conn?.removeEventListener?.("change", sync);
    };
  }, []);

  if (offline) {
    return (
      <div role="alert" className="anim-pop fixed inset-x-0 top-0 z-[95] flex items-center justify-center gap-2 bg-rose-600 px-4 py-2 text-sm font-medium text-white">
        <WifiOff className="size-4" aria-hidden />
        You are offline. We&apos;ll reconnect automatically. You can still call us.
      </div>
    );
  }

  if (slow && !dismissed) {
    return (
      <div role="status" className="anim-pop fixed inset-x-3 bottom-24 z-[55] mx-auto flex max-w-md items-center gap-3 rounded-xl border border-clay-100 bg-clay-50 p-3 text-sm text-brand-900 shadow-soft sm:bottom-6">
        <Wifi className="size-4 shrink-0 text-clay-600" aria-hidden />
        <p className="flex-1">Slow connection detected. Pages may take a moment, images load as they arrive.</p>
        <button onClick={() => setDismissed(true)} aria-label="Dismiss" className="rounded p-1 text-ink-500 hover:text-brand-900">
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return null;
}
