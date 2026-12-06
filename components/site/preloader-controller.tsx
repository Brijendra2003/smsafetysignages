"use client";

import { useEffect } from "react";

/** Fades the splash out once the page is interactive and remembers it for this session. */
export function PreloaderController() {
  useEffect(() => {
    const el = document.getElementById("sm-preloader");
    if (!el) return;
    const done = () => {
      el.dataset.done = "true";
      try {
        sessionStorage.setItem("sm-preloaded", "1");
      } catch {}
    };
    // Keep it up briefly so it does not flash on fast connections.
    const minDelay = new Promise((r) => setTimeout(r, 700));
    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true }));
    Promise.all([minDelay, loaded]).then(done);
  }, []);
  return null;
}
