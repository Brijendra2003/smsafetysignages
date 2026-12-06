"use client";

import { useActionState, useEffect, useId } from "react";
import { CheckCircle2, Lock, Send } from "lucide-react";
import { submitLead } from "@/app/actions/leads";
import { initialActionState, type LeadSource, type QuoteItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { siteButton } from "./site-button";
import { useQuote } from "./quote-provider";

type Props = {
  source: LeadSource;
  submitLabel?: string;
  subjects?: string[];
  defaultSubject?: string;
  defaultMessage?: string;
  showCity?: boolean;
  /** Attach the quote basket to the lead and clear it on success. */
  withBasket?: boolean;
  extraItems?: QuoteItem[];
  className?: string;
};

export const inputClass =
  "h-11 w-full rounded-md border border-sand-300 bg-cream/60 px-3.5 text-sm text-brand-900 outline-none transition placeholder:text-ink-400 focus:border-clay-500 focus:bg-white focus:ring-2 focus:ring-clay-500/15 aria-[invalid=true]:border-rose-500";

function Field({ label, name, required, error, children }: { label: string; name: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <label className="block" htmlFor={name}>
      <span className="mb-1.5 block text-xs font-semibold text-brand-900">
        {label} {required && <span className="text-rose-600">*</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-rose-600">{error}</span>}
    </label>
  );
}

export function LeadForm({ source, submitLabel = "Get my quote", subjects, defaultSubject, defaultMessage, showCity, withBasket, extraItems, className }: Props) {
  const [state, action, pending] = useActionState(submitLead, initialActionState);
  const { items, clear } = useQuote();
  const uid = useId();
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const attached = withBasket ? items : extraItems ?? [];

  useEffect(() => {
    if (state.ok && withBasket) clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to a new successful submit
  }, [state]);

  if (state.ok) {
    return (
      <div className={cn("anim-pop flex flex-col items-center rounded-2xl bg-success-50 p-8 text-center", className)} role="status">
        <CheckCircle2 className="size-14 text-success-600" aria-hidden />
        <h3 className="mt-3 font-display text-2xl font-semibold text-brand-900">Enquiry received!</h3>
        <p className="mt-2 max-w-sm text-ink-600">{state.message}</p>
      </div>
    );
  }

  const id = (n: string) => `${uid}-${n}`;

  return (
    <form action={action} className={cn("space-y-4", className)} noValidate>
      <input type="hidden" name="source" value={source} />
      <input type="hidden" name="items" value={JSON.stringify(attached)} />
      {/* Honeypot, hidden from people and assistive tech */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" name={id("name")} required error={e.name}>
          <input id={id("name")} name="name" defaultValue={v.name} autoComplete="name" required aria-invalid={!!e.name} className={inputClass} placeholder="Your name" />
        </Field>
        <Field label="Phone / WhatsApp" name={id("phone")} required error={e.phone}>
          <input id={id("phone")} name="phone" type="tel" inputMode="tel" defaultValue={v.phone} autoComplete="tel" required aria-invalid={!!e.phone} className={inputClass} placeholder="+91 98765 43210" />
        </Field>
        <Field label="Email" name={id("email")} error={e.email}>
          <input id={id("email")} name="email" type="email" defaultValue={v.email} autoComplete="email" aria-invalid={!!e.email} className={inputClass} placeholder="you@company.com" />
        </Field>
        <Field label="Company" name={id("company")} error={e.company}>
          <input id={id("company")} name="company" defaultValue={v.company} autoComplete="organization" className={inputClass} placeholder="Company name" />
        </Field>
        {showCity && (
          <Field label="City" name={id("city")} error={e.city}>
            <input id={id("city")} name="city" defaultValue={v.city} autoComplete="address-level2" className={inputClass} placeholder="Mumbai" />
          </Field>
        )}
        {subjects ? (
          <Field label="What do you need?" name={id("subject")} error={e.subject}>
            <select id={id("subject")} name="subject" defaultValue={v.subject ?? defaultSubject ?? ""} className={inputClass}>
              <option value="">Select a product type</option>
              {subjects.map((s) => (
                <option key={s}>{s}</option>
              ))}
              <option>Custom / other</option>
            </select>
          </Field>
        ) : (
          defaultSubject && <input type="hidden" name="subject" value={defaultSubject} />
        )}
      </div>
      <Field label="Message" name={id("message")} error={e.message}>
        <textarea
          id={id("message")}
          name="message"
          rows={4}
          defaultValue={v.message ?? defaultMessage}
          className={cn(inputClass, "h-auto py-3")}
          placeholder="Quantity, sizes, material, delivery location…"
        />
      </Field>

      {state.message && !state.ok && (
        <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
          {state.message}
        </p>
      )}

      <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-1.5 text-xs text-ink-500">
          <Lock className="size-3.5" aria-hidden /> We reply within one working day. Your details are never shared.
        </p>
        <button type="submit" disabled={pending} aria-busy={pending} className={siteButton("solid", "lg", "w-full sm:w-auto")}>
          {pending ? <Spinner /> : <Send className="size-4" />}
          {pending ? "Sending…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
