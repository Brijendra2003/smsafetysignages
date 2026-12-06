import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAdmin, safeNext } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { LoginForm } from "@/components/admin/login-form";
import { SetupNotice } from "@/components/admin/ui";
import { SignLoader } from "@/components/ui/spinner";
import { RunningMan } from "@/components/ui/sign-art";

export const metadata: Metadata = { title: "Sign in" };

async function LoginContent({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const sp = await searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : undefined);
  if (await getAdmin()) redirect(next);
  return isSupabaseConfigured ? <LoginForm next={next} /> : <SetupNotice what="Supabase" />;
}

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-brand-950 p-12 text-white lg:flex">
        <Image src="/brand/logo-dark.png" alt="SM Safety & Signages" width={430} height={202} className="h-20 w-auto self-start" priority />
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-tight">
            Leads, orders and catalogue.
            <br />
            <span className="text-accent-400">All in one place.</span>
          </h1>
          <p className="mt-4 max-w-md text-white/70">Follow up enquiries, convert them to orders, print proforma invoices and keep the website up to date.</p>
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/40">Safety today, secure tomorrow</p>
        <RunningMan className="absolute -bottom-10 -right-10 size-96 text-white/[0.04]" strokeWidth={3} />
        <div className="tricolor-line absolute inset-x-0 bottom-0 h-1" />
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Image src="/brand/logo-horizontal.png" alt="SM Safety & Signages" width={476} height={122} className="mb-8 h-12 w-auto mix-blend-multiply lg:hidden" />
          <h2 className="font-display text-2xl font-extrabold text-brand-900">Admin sign in</h2>
          <p className="mb-6 mt-1 text-sm text-ink-500">Staff access only.</p>
          <Suspense fallback={<SignLoader label="Checking your session…" className="py-10" />}>
            <LoginContent searchParams={searchParams} />
          </Suspense>
          <Link href="/" className="mt-8 block text-center text-sm text-ink-500 hover:text-brand-900">
            ← Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}
