"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { heroImagesSchema, heroOrderSchema, heroSlideSchema } from "@/lib/admin-validation";
import { adminDb } from "@/lib/auth";
import { bool, json, str, values } from "@/lib/form-data";
import { refreshPublic } from "@/lib/revalidate";
import type { ActionState } from "@/lib/types";
import { fieldErrors } from "@/lib/validation";

type Db = Awaited<ReturnType<typeof adminDb>>["supabase"];

/** Next free position, so new slides are added at the end of the carousel. */
async function nextSortOrder(supabase: Db) {
  const { data } = await supabase.from("hero_slides").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
  return (data?.sort_order ?? 0) + 1;
}

export async function saveHeroSlide(id: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await adminDb();
  const parsed = heroSlideSchema.safeParse({
    image_url: str(formData, "image_url"),
    alt: str(formData, "alt"),
    caption: str(formData, "caption"),
    fit: str(formData, "fit") || "cover",
    is_active: bool(formData, "is_active"),
  });
  if (!parsed.success) return { ok: false, message: "Please fix the errors.", errors: fieldErrors(parsed.error), values: values(formData) };
  const { error } = id
    ? await supabase.from("hero_slides").update(parsed.data).eq("id", id)
    : await supabase.from("hero_slides").insert({ ...parsed.data, sort_order: await nextSortOrder(supabase) });
  if (error) return { ok: false, message: error.message, values: values(formData) };
  refreshPublic("hero");
  if (!id) redirect("/admin/hero");
  refresh();
  return { ok: true, message: "Slide saved." };
}

/** Quick bulk add from the slides list: one visible slide per uploaded image. */
export async function addHeroSlides(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await adminDb();
  const parsed = heroImagesSchema.safeParse(json<string[]>(formData, "images", []));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Upload at least one image." };
  const start = await nextSortOrder(supabase);
  const rows = parsed.data.map((image_url, i) => ({ image_url, sort_order: start + i, is_active: true }));
  const { error } = await supabase.from("hero_slides").insert(rows);
  if (error) return { ok: false, message: error.message };
  refreshPublic("hero");
  refresh();
  return { ok: true, message: rows.length === 1 ? "1 slide added." : `${rows.length} slides added.` };
}

export async function toggleHeroSlide(id: string, value: boolean) {
  const { supabase } = await adminDb();
  const { error } = await supabase.from("hero_slides").update({ is_active: value }).eq("id", id);
  if (error) throw new Error(error.message);
  refreshPublic("hero");
  refresh();
}

/** Saves the drag-and-drop order: position in `ids` becomes the sort order. */
export async function reorderHeroSlides(ids: string[]) {
  const parsed = heroOrderSchema.safeParse(ids);
  if (!parsed.success) throw new Error("Invalid order");
  const { supabase } = await adminDb();
  const results = await Promise.all(parsed.data.map((id, i) => supabase.from("hero_slides").update({ sort_order: i + 1 }).eq("id", id)));
  const failed = results.find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);
  refreshPublic("hero");
  refresh();
}

export async function deleteHeroSlide(id: string) {
  const { supabase } = await adminDb();
  const { error } = await supabase.from("hero_slides").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshPublic("hero");
  redirect("/admin/hero");
}
