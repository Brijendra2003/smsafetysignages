"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import type { HeroSlide } from "@/lib/types";
import { cn } from "@/lib/utils";

const INTERVAL = 5000;

const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(reducedQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const useReducedMotion = () => useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);

/** Remote images outside Cloudinary are not in next.config remotePatterns, so they skip optimisation. */
const isUnoptimized = (src: string) => /^https?:\/\//.test(src) && !src.includes("res.cloudinary.com");

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Round hero carousel with vertical 01 / 02 / 03 indicators. Slides cross-fade every 5 s;
 * autoplay pauses on hover, keyboard focus, a hidden tab, the pause button and reduced-motion.
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [hidden, setHidden] = useState(false);
  const reduced = useReducedMotion();
  const swipeX = useRef<number | null>(null);

  const count = slides.length;
  const current = count ? index % count : 0;
  const canPlay = count > 1 && !reduced;
  const running = canPlay && !stopped && !hovered && !focused && !hidden;

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => clearTimeout(t);
  }, [running, current, count]);

  if (!count) return null;

  const go = (i: number) => setIndex(((i % count) + count) % count);

  return (
    <div
      className="grid grid-cols-[1fr_auto] items-center gap-3 sm:gap-5"
      role="region"
      aria-roledescription="carousel"
      aria-label="Our products"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      {/* Circle stage */}
      <div
        className="relative aspect-square w-full touch-pan-y select-none"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") swipeX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (swipeX.current === null) return;
          const dx = e.clientX - swipeX.current;
          swipeX.current = null;
          if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => (swipeX.current = null)}
      >
        <div className="absolute inset-[4%] rounded-full bg-tile-sand" />
        <div className="absolute inset-[4%] overflow-hidden rounded-full [mask-image:radial-gradient(white,black)]">
          {slides.map((s, i) => {
            const active = i === current;
            return (
              <div
                key={s.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}${s.caption ? `: ${s.caption}` : ""}`}
                aria-hidden={!active}
                className={cn("absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-out", active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0")}
              >
                <Image
                  src={s.image_url}
                  alt={s.alt ?? s.caption ?? ""}
                  fill
                  sizes="(max-width: 640px) 85vw, (max-width: 1024px) 60vw, 480px"
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "low"}
                  draggable={false}
                  unoptimized={isUnoptimized(s.image_url)}
                  className={s.fit === "contain" ? "object-contain p-[13%] drop-shadow-[0_22px_24px_rgb(60_40_20/0.28)]" : "object-cover"}
                  style={s.position ? { objectPosition: s.position } : undefined}
                />
              </div>
            );
          })}
          {/* Soft highlight so photos sit inside the warm circle */}
          <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_28%_22%,rgb(255_255_255/0.28),transparent_50%)] ring-1 ring-inset ring-black/5" />
        </div>

        {slides[current]?.caption && (
          <p key={slides[current].id} className="anim-pop absolute bottom-[9%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-900 shadow-card" aria-hidden>
            {slides[current].caption}
          </p>
        )}
      </div>

      {/* Vertical numbered indicators */}
      {count > 1 && (
        <div className="flex flex-col items-center gap-4">
          <ol className="flex flex-col gap-3">
            {slides.map((s, i) => {
              const active = i === current;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Show slide ${i + 1}${s.caption ? `: ${s.caption}` : ""}`}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "group flex items-center gap-2 py-1 font-display text-sm tabular-nums transition-colors",
                      active ? "font-semibold text-brand-900" : "text-ink-400 hover:text-brand-900",
                    )}
                  >
                    <span className="relative h-7 w-0.5 overflow-hidden rounded-full bg-sand-300" aria-hidden>
                      {active && (
                        <span
                          key={`${current}-${running}`}
                          className="absolute inset-0 origin-top rounded-full bg-clay-600"
                          style={running ? { animation: `hero-progress ${INTERVAL}ms linear both` } : undefined}
                        />
                      )}
                    </span>
                    {pad(i + 1)}
                  </button>
                </li>
              );
            })}
          </ol>
          {canPlay && (
            <button
              type="button"
              onClick={() => setStopped((v) => !v)}
              className="grid size-8 place-items-center rounded-full border border-sand-300 text-brand-900 transition hover:border-clay-500 hover:text-clay-600"
              aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
            >
              {stopped ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
