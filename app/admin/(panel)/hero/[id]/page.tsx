import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteHeroSlide } from "@/app/admin/actions/hero";
import { getAdminHeroSlides } from "@/lib/data/admin";
import { ConfirmAction } from "@/components/admin/client-ui";
import { HeroSlideForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Hero Slide" };

export default async function HeroSlideEditPage({ params }: PageProps<"/admin/hero/[id]">) {
  const { id } = await params;
  const slide = id === "new" ? null : ((await getAdminHeroSlides()).slides.find((s) => s.id === id) ?? null);
  if (id !== "new" && !slide) notFound();
  return (
    <>
      <PageHeader
        title={slide ? "Edit slide" : "Add slide"}
        back={{ href: "/admin/hero", label: "Hero Slides" }}
        actions={
          slide && (
            <ConfirmAction action={deleteHeroSlide.bind(null, slide.id)} confirm="Delete this slide?">
              <Trash2 className="size-4" /> Delete
            </ConfirmAction>
          )
        }
      />
      <HeroSlideForm key={slide?.id ?? "new"} slide={slide} />
    </>
  );
}
