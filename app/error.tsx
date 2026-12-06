"use client";

import Link from "next/link";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { siteButton } from "@/components/site/site-button";

export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-safety-300/40 text-brand-900">
        <TriangleAlert className="size-8" aria-hidden />
      </span>
      <h1 className="mt-5 font-display text-2xl font-semibold text-brand-900">Something went wrong</h1>
      <p className="mt-2 max-w-md text-ink-500">This can happen on a weak connection. Please try again, or call us directly.</p>
      <div className="mt-6 flex gap-3">
        <button onClick={() => retry()} className={siteButton("solid", "md")}>
          <RefreshCw className="size-4" /> Try again
        </button>
        <Link href="/" className={siteButton("outline", "md")}>
          Go home
        </Link>
      </div>
    </div>
  );
}
