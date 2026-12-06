"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, GripVertical, Pencil, Trash2 } from "lucide-react";
import { addHeroSlides, deleteHeroSlide, reorderHeroSlides, toggleHeroSlide } from "@/app/admin/actions/hero";
import { initialActionState, type ActionState, type HeroSlide } from "@/lib/types";
import { cldUrl, cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmAction, FormMessage, SubmitButton, ToggleAction } from "./client-ui";
import { ImageUploader } from "./image-uploader";
import { Card } from "./ui";

const sameOrder = (a: HeroSlide[], b: HeroSlide[]) => a.length === b.length && a.every((s, i) => s.id === b[i].id);

/** Upload several images at once; each becomes a visible slide at the end of the carousel. */
export function HeroBulkUpload() {
  const [resetKey, setResetKey] = useState(0);
  const [state, action] = useActionState(async (prev: ActionState, formData: FormData) => {
    const result = await addHeroSlides(prev, formData);
    if (result.ok) setResetKey((k) => k + 1);
    return result;
  }, initialActionState);
  return (
    <Card title="Upload new slides">
      <form action={action} className="space-y-3">
        <ImageUploader key={resetKey} name="images" folder="hero" max={12} />
        <div className="flex flex-wrap items-center gap-3">
          <SubmitButton pendingText="Adding…">Add to carousel</SubmitButton>
          <FormMessage state={state} />
        </div>
      </form>
    </Card>
  );
}

/** Slides in carousel order. Drag a card (or use the arrows) to reorder; the order saves automatically. */
export function HeroSlideList({ slides }: { slides: HeroSlide[] }) {
  const [items, setItems] = useState(slides);
  const [dragId, setDragId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, start] = useTransition();
  const before = useRef<HeroSlide[]>(slides);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with server data after save/toggle/delete
    setItems(slides);
    before.current = slides;
  }, [slides]);

  function save(next: HeroSlide[]) {
    const prev = before.current;
    if (sameOrder(prev, next)) return;
    setError(null);
    start(async () => {
      try {
        await reorderHeroSlides(next.map((s) => s.id));
        before.current = next;
      } catch {
        setItems(prev);
        setError("Could not save the new order. Please try again.");
      }
    });
  }

  function moveTo(id: string, target: number) {
    setItems((prev) => {
      const from = prev.findIndex((s) => s.id === id);
      if (from < 0 || target < 0 || target >= prev.length || from === target) return prev;
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  function step(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    save(next);
  }

  const visible = items.filter((s) => s.is_active).length;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-ink-600">
          <strong className="text-brand-900">{visible}</strong> of {items.length} slide{items.length === 1 ? "" : "s"} shown on the website. Drag the cards to change the order.
        </p>
        <span className="flex min-h-5 items-center gap-2 text-xs font-medium" aria-live="polite">
          {saving ? (
            <>
              <Spinner className="size-3.5 text-accent-500" /> Saving order…
            </>
          ) : error ? (
            <span className="text-rose-600">{error}</span>
          ) : null}
        </span>
      </div>

      <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((s, i) => (
          <li
            key={s.id}
            draggable
            onDragStart={(e) => {
              setDragId(s.id);
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", s.id);
            }}
            onDragOver={(e) => {
              if (!dragId) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              if (dragId !== s.id) moveTo(dragId, i);
            }}
            onDrop={(e) => e.preventDefault()}
            onDragEnd={() => {
              setDragId(null);
              save(items);
            }}
            className={cn(
              "group flex flex-col rounded-2xl border bg-white p-4 transition",
              dragId === s.id ? "scale-[0.98] border-accent-400 opacity-60 shadow-lg" : "border-ink-200",
              !s.is_active && "bg-ink-50",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex cursor-grab items-center gap-1.5 text-sm font-bold text-brand-900 active:cursor-grabbing" title="Drag to reorder">
                <GripVertical className="size-4 text-ink-400" aria-hidden />
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex items-center gap-1">
                <button type="button" onClick={() => step(i, -1)} disabled={i === 0 || saving} className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100 disabled:opacity-30" aria-label={`Move slide ${i + 1} earlier`}>
                  <ArrowUp className="size-4" />
                </button>
                <button type="button" onClick={() => step(i, 1)} disabled={i === items.length - 1 || saving} className="grid size-8 place-items-center rounded-lg text-ink-500 hover:bg-ink-100 disabled:opacity-30" aria-label={`Move slide ${i + 1} later`}>
                  <ArrowDown className="size-4" />
                </button>
              </span>
            </div>

            <div className={cn("relative mx-auto my-4 aspect-square w-full max-w-[220px] overflow-hidden rounded-full bg-[#f4eee7]", !s.is_active && "opacity-50 grayscale")}>
              <Image
                src={cldUrl(s.image_url, 500)}
                alt={s.alt ?? ""}
                fill
                draggable={false}
                sizes="220px"
                className={s.fit === "contain" ? "object-contain p-6" : "object-cover"}
                unoptimized={!s.image_url.includes("res.cloudinary.com")}
              />
              {s.caption && <span className="absolute inset-x-0 bottom-5 mx-auto w-fit max-w-[80%] truncate rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-brand-900 shadow">{s.caption}</span>}
            </div>

            <div className="mt-auto flex items-center justify-between gap-2 border-t border-ink-100 pt-3">
              <span className="flex items-center gap-2 text-xs font-semibold text-ink-600">
                <ToggleAction checked={s.is_active} action={toggleHeroSlide.bind(null, s.id)} label={`Show slide ${i + 1} on website`} />
                {s.is_active ? "Shown" : "Hidden"}
              </span>
              <span className="flex items-center gap-1">
                <Link href={`/admin/hero/${s.id}`} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand-900 hover:bg-ink-100">
                  <Pencil className="size-3.5" /> Edit
                </Link>
                <ConfirmAction action={deleteHeroSlide.bind(null, s.id)} confirm="Delete this slide? The image will be removed from the carousel.">
                  <Trash2 className="size-3.5" />
                  <span className="sr-only">Delete slide {i + 1}</span>
                </ConfirmAction>
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
