"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, Printer, X } from "lucide-react";
import type { ActionState } from "@/lib/types";
import { cn, titleCase } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function SubmitButton({ children, variant = "primary", className, pendingText = "Saving…" }: { children: ReactNode; variant?: "primary" | "brand" | "outline"; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} loading={pending} className={className}>
      {pending ? pendingText : children}
    </Button>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- show each new result
    setVisible(true);
    if (!state.ok) return;
    const t = setTimeout(() => setVisible(false), 4000);
    return () => clearTimeout(t);
  }, [state]);
  if (!state.message || !visible) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={cn("anim-pop flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium", state.ok ? "bg-success-50 text-success-700" : "bg-rose-50 text-rose-700")}
    >
      {state.ok && <CheckCircle2 className="size-4" aria-hidden />}
      {state.message}
    </p>
  );
}

/** Runs a server action after a confirm() prompt, showing a spinner while it works. */
export function ConfirmAction({
  action,
  confirm: message,
  children,
  className,
}: {
  action: () => Promise<unknown>;
  confirm: string;
  children: ReactNode;
  className?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (window.confirm(message)) start(async () => void (await action()));
      }}
      className={cn("inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60", className)}
    >
      {pending && <Spinner className="size-3.5" />}
      {children}
    </button>
  );
}

/** Switch that calls a server action; optimistic with rollback on failure. */
export function ToggleAction({ checked, action, label }: { checked: boolean; action: (next: boolean) => Promise<unknown>; label: string }) {
  const [value, setValue] = useState(checked);
  const [pending, start] = useTransition();
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with server value
    setValue(checked);
  }, [checked]);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={label}
      disabled={pending}
      onClick={() => {
        const next = !value;
        setValue(next);
        start(async () => {
          try {
            await action(next);
          } catch {
            setValue(!next);
          }
        });
      }}
      className={cn("relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition", value ? "bg-success-500" : "bg-ink-300", pending && "opacity-60")}
    >
      <span className={cn("grid size-5 place-items-center rounded-full bg-white shadow transition", value ? "translate-x-5" : "translate-x-0.5")}>
        {pending && <Spinner className="size-3 text-ink-500" />}
      </span>
    </button>
  );
}

/** Select that saves as soon as it changes. */
export function StatusSelect({ value, options, action, label }: { value: string; options: readonly string[]; action: (next: string) => Promise<unknown>; label: string }) {
  const [current, setCurrent] = useState(value);
  const [pending, start] = useTransition();
  return (
    <span className="relative inline-flex items-center">
      <select
        aria-label={label}
        value={current}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value;
          const prev = current;
          setCurrent(next);
          start(async () => {
            try {
              await action(next);
            } catch {
              setCurrent(prev);
            }
          });
        }}
        className="h-9 rounded-lg border border-ink-200 bg-white pl-2.5 pr-8 text-sm font-medium outline-none focus:border-accent-500"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {titleCase(o)}
          </option>
        ))}
      </select>
      {pending && <Spinner className="absolute -right-6 text-accent-500" />}
    </span>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} className="anim-pop m-auto w-[min(92vw,32rem)] rounded-2xl p-0 shadow-lift backdrop:bg-brand-950/50">
      <div className="flex items-center justify-between border-b border-ink-100 px-5 py-3.5">
        <h2 className="font-display font-bold text-brand-900">{title}</h2>
        <button onClick={onClose} className="rounded-md p-1 text-ink-500 hover:bg-ink-100" aria-label="Close">
          <X className="size-4" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}

export function PrintButton() {
  return (
    <Button variant="brand" onClick={() => window.print()} icon={<Printer className="size-4" />}>
      Print / Save PDF
    </Button>
  );
}
