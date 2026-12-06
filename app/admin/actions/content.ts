"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { clientSchema, settingsSchema, testimonialSchema } from "@/lib/admin-validation";
import { adminDb } from "@/lib/auth";
import { bool, json, str, values } from "@/lib/form-data";
import { refreshPublic } from "@/lib/revalidate";
import type { ActionState, Stat } from "@/lib/types";
import { fieldErrors } from "@/lib/validation";

/* ---------------- clients ---------------- */
export async function saveClient(id: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await adminDb();
  const parsed = clientSchema.safeParse({
    name: str(formData, "name"),
    logo_url: str(formData, "logo_url"),
    website: str(formData, "website"),
    sort_order: str(formData, "sort_order") || "0",
    is_active: bool(formData, "is_active"),
  });
  if (!parsed.success) return { ok: false, message: "Please fix the errors.", errors: fieldErrors(parsed.error), values: values(formData) };
  const { error } = id ? await supabase.from("clients").update(parsed.data).eq("id", id) : await supabase.from("clients").insert(parsed.data);
  if (error) return { ok: false, message: error.message, values: values(formData) };
  refreshPublic("clients");
  if (!id) redirect("/admin/clients");
  refresh();
  return { ok: true, message: "Client saved." };
}

export async function toggleClient(id: string, value: boolean) {
  const { supabase } = await adminDb();
  const { error } = await supabase.from("clients").update({ is_active: value }).eq("id", id);
  if (error) throw new Error(error.message);
  refreshPublic("clients");
  refresh();
}

export async function deleteClient(id: string) {
  const { supabase } = await adminDb();
  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshPublic("clients");
  redirect("/admin/clients");
}

/* ---------------- testimonials ---------------- */
export async function saveTestimonial(id: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await adminDb();
  const parsed = testimonialSchema.safeParse({
    name: str(formData, "name"),
    role: str(formData, "role"),
    company: str(formData, "company"),
    quote: str(formData, "quote"),
    rating: str(formData, "rating") || "5",
    avatar_url: str(formData, "avatar_url"),
    sort_order: str(formData, "sort_order") || "0",
    is_active: bool(formData, "is_active"),
  });
  if (!parsed.success) return { ok: false, message: "Please fix the errors.", errors: fieldErrors(parsed.error), values: values(formData) };
  const { error } = id ? await supabase.from("testimonials").update(parsed.data).eq("id", id) : await supabase.from("testimonials").insert(parsed.data);
  if (error) return { ok: false, message: error.message, values: values(formData) };
  refreshPublic("testimonials");
  if (!id) redirect("/admin/testimonials");
  refresh();
  return { ok: true, message: "Testimonial saved." };
}

export async function toggleTestimonial(id: string, value: boolean) {
  const { supabase } = await adminDb();
  const { error } = await supabase.from("testimonials").update({ is_active: value }).eq("id", id);
  if (error) throw new Error(error.message);
  refreshPublic("testimonials");
  refresh();
}

export async function deleteTestimonial(id: string) {
  const { supabase } = await adminDb();
  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshPublic("testimonials");
  redirect("/admin/testimonials");
}

/* ---------------- settings ---------------- */
export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await adminDb();
  const parsed = settingsSchema.safeParse({
    phone: str(formData, "phone"),
    whatsapp: str(formData, "whatsapp"),
    email: str(formData, "email"),
    address: str(formData, "address"),
    map_query: str(formData, "map_query"),
    hours: str(formData, "hours"),
    facebook_url: str(formData, "facebook_url"),
    instagram_url: str(formData, "instagram_url"),
    linkedin_url: str(formData, "linkedin_url"),
    youtube_url: str(formData, "youtube_url"),
    catalog_url: str(formData, "catalog_url"),
    announcement: str(formData, "announcement"),
    stats: json<Stat[]>(formData, "stats", []).filter((s) => s.value && s.label),
  });
  if (!parsed.success) return { ok: false, message: "Please fix the errors.", errors: fieldErrors(parsed.error), values: values(formData) };
  const { error } = await supabase.from("site_settings").upsert({ id: 1, ...parsed.data });
  if (error) return { ok: false, message: error.message, values: values(formData) };
  refreshPublic("settings");
  refresh();
  return { ok: true, message: "Settings saved. The website is updated." };
}
