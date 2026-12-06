"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { signIn } from "@/app/admin/actions/auth";
import { initialActionState } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { adminInput, Field } from "./ui";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signIn, initialActionState);
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? "/admin"} />
      <Field label="Email">
        <input name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} className={adminInput} placeholder="you@smsafety.in" />
      </Field>
      <Field label="Password">
        <span className="relative block">
          <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${adminInput} pr-10`} placeholder="••••••••" />
          <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-400 hover:text-brand-900" aria-label={show ? "Hide password" : "Show password"}>
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </span>
      </Field>
      {state.message && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
          {state.message}
        </p>
      )}
      <Button type="submit" size="lg" loading={pending} icon={<LogIn className="size-4" />} className="w-full">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
