import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteTestimonial } from "@/app/admin/actions/content";
import { getAdminTestimonials } from "@/lib/data/admin";
import { ConfirmAction } from "@/components/admin/client-ui";
import { TestimonialForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Testimonial" };

export default async function TestimonialEditPage({ params }: PageProps<"/admin/testimonials/[id]">) {
  const { id } = await params;
  const testimonial = id === "new" ? null : ((await getAdminTestimonials()).find((t) => t.id === id) ?? null);
  if (id !== "new" && !testimonial) notFound();
  return (
    <>
      <PageHeader
        title={testimonial ? `Testimonial from ${testimonial.name}` : "Add testimonial"}
        back={{ href: "/admin/testimonials", label: "Testimonials" }}
        actions={
          testimonial && (
            <ConfirmAction action={deleteTestimonial.bind(null, testimonial.id)} confirm="Delete this testimonial?">
              <Trash2 className="size-4" /> Delete
            </ConfirmAction>
          )
        }
      />
      <TestimonialForm key={testimonial?.id ?? "new"} testimonial={testimonial} />
    </>
  );
}
