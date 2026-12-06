import type { Metadata } from "next";
import Link from "next/link";
import { Plus, TriangleAlert } from "lucide-react";
import { getAdminHeroSlides } from "@/lib/data/admin";
import { HeroBulkUpload, HeroSlideList } from "@/components/admin/hero-slides";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Hero Slides" };

export default async function HeroSlidesPage() {
  const { slides, error } = await getAdminHeroSlides();
  return (
    <>
      <PageHeader
        title="Hero Slides"
        sub="Images in the round carousel at the top of the home page. Until at least one slide is shown, the website uses the built-in photos."
        actions={
          <Link href="/admin/hero/new" className={buttonClass("primary", "sm")}>
            <Plus className="size-4" /> Add slide
          </Link>
        }
      />
      {error ? (
        <div className="flex gap-3 rounded-2xl border border-safety-400 bg-safety-300/20 p-5 text-sm text-brand-900">
          <TriangleAlert className="size-5 shrink-0 text-safety-500" aria-hidden />
          <div>
            <p className="font-bold">Hero slides are not set up in the database yet</p>
            <p className="mt-1 text-ink-600">
              Run <code className="rounded bg-white px-1">supabase/hero-slides.sql</code> in the Supabase SQL Editor, then reload this page.
            </p>
            <p className="mt-1 text-xs text-ink-500">Details: {error}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <HeroBulkUpload />
          {slides.length ? (
            <HeroSlideList slides={slides} />
          ) : (
            <div className="rounded-2xl border border-ink-200 bg-white">
              <EmptyState title="No slides yet" text="Upload images above. The website shows the built-in photos until then." />
            </div>
          )}
        </div>
      )}
    </>
  );
}
