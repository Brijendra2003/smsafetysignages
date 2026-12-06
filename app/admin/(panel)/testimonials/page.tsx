import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { toggleTestimonial } from "@/app/admin/actions/content";
import { getAdminTestimonials } from "@/lib/data/admin";
import { ToggleAction } from "@/components/admin/client-ui";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsPage() {
  const testimonials = await getAdminTestimonials();
  return (
    <>
      <PageHeader
        title="Testimonials"
        sub="Customer reviews shown on the home page."
        actions={
          <Link href="/admin/testimonials/new" className={buttonClass("primary", "sm")}>
            <Plus className="size-4" /> Add testimonial
          </Link>
        }
      />
      {testimonials.length ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {testimonials.map((t) => (
            <li key={t.id} className="flex flex-col rounded-2xl border border-ink-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="flex gap-0.5" aria-label={`${t.rating} stars`}>
                  {Array.from({ length: t.rating }, (_, i) => (
                    <Star key={i} className="size-4 fill-safety-400 text-safety-400" aria-hidden />
                  ))}
                </span>
                <ToggleAction checked={t.is_active} action={toggleTestimonial.bind(null, t.id)} label={`Show testimonial from ${t.name}`} />
              </div>
              <p className="mt-3 line-clamp-4 flex-1 text-sm text-ink-700">&ldquo;{t.quote}&rdquo;</p>
              <Link href={`/admin/testimonials/${t.id}`} className="mt-4 text-sm font-semibold text-brand-900 hover:text-accent-600">
                {t.name}
                <span className="block text-xs font-normal text-ink-500">{[t.role, t.company].filter(Boolean).join(", ")}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-ink-200 bg-white">
          <EmptyState title="No testimonials yet" />
        </div>
      )}
    </>
  );
}
