"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Top progress bar during client navigations. Starts on internal link clicks and
 * finishes when the new pathname commits. On slow networks this is the visitor's
 * signal that the tap registered.
 */
export function RouteSpinner() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- navigation finished
    setActive(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return;
      setActive(true);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!active) return;
    const failsafe = setTimeout(() => setActive(false), 15000);
    return () => clearTimeout(failsafe);
  }, [active]);

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-x-0 top-0 z-[90] h-[3px] overflow-hidden transition-opacity duration-300 ${active ? "opacity-100" : "opacity-0"}`}
    >
      <div className="anim-progress tricolor-line h-full w-full origin-left" />
    </div>
  );
}
