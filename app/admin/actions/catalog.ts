"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { categorySchema, productSchema } from "@/lib/admin-validation";
import { adminDb } from "@/lib/auth";
import { bool, json, str, values } from "@/lib/form-data";
import { refreshPublic } from "@/lib/revalidate";
import type { ActionState, Spec } from "@/lib/types";
import { fieldErrors } from "@/lib/validation";

function uniqueError(error: { code?: string; message: string }, formData: FormData): ActionState {
  if (error.code === "23505") return { ok: false, message: "That slug is already used.", errors: { slug: "Slug must be unique" }, values: values(formData) };
  return { ok: false, message: error.message, values: values(formData) };
}

/* ---------------- products ---------------- */
export async function saveProduct(id: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await adminDb();
  const priceRaw = str(formData, "price");
  const parsed = productSchema.safeParse({
    name: str(formData, "name"),
    slug: str(formData, "slug"),
    category_id: str(formData, "category_id") || null,
    sku: str(formData, "sku"),
    short_description: str(formData, "short_description"),
    description: str(formData, "description"),
    images: json<string[]>(formData, "images", []),
    features: json<string[]>(formData, "features", []).filter(Boolean),
    specs: json<Spec[]>(formData, "specs", []).filter((s) => s.label && s.value),
    price: priceRaw === "" ? null : Number(priceRaw),
    unit: str(formData, "unit"),
    min_order_qty: str(formData, "min_order_qty") || "1",
    badge: str(formData, "badge"),
    is_featured: bool(formData, "is_featured"),
    is_active: bool(formData, "is_active"),
    sort_order: str(formData, "sort_order") || "0",
  });
  if (!parsed.success) return { ok: false, message: "Please fix the errors.", errors: fieldErrors(parsed.error), values: values(formData) };

  if (id) {
    const { error } = await supabase.from("products").update(parsed.data).eq("id", id);
    if (error) return uniqueError(error, formData);
    refreshPublic("catalog");
    refresh();
    return { ok: true, message: "Product saved. It's live on the website." };
  }
  const { error } = await supabase.from("products").insert(parsed.data);
  if (error) return uniqueError(error, formData);
  refreshPublic("catalog");
  redirect("/admin/products");
}

export async function toggleProduct(id: string, field: "is_active" | "is_featured", value: boolean) {
  const { supabase } = await adminDb();
  const { error } = await supabase.from("products").update({ [field]: value }).eq("id", id);
  if (error) throw new Error(error.message);
  refreshPublic("catalog");
  refresh();
}

export async function deleteProduct(id: string) {
  const { supabase } = await adminDb();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshPublic("catalog");
  redirect("/admin/products");
}

/* ---------------- categories ---------------- */
export async function saveCategory(id: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await adminDb();
  const parsed = categorySchema.safeParse({
    name: str(formData, "name"),
    slug: str(formData, "slug"),
    tagline: str(formData, "tagline"),
    description: str(formData, "description"),
    image_url: str(formData, "image_url"),
    sort_order: str(formData, "sort_order") || "0",
    is_active: bool(formData, "is_active"),
  });
  if (!parsed.success) return { ok: false, message: "Please fix the errors.", errors: fieldErrors(parsed.error), values: values(formData) };

  const { error } = id ? await supabase.from("categories").update(parsed.data).eq("id", id) : await supabase.from("categories").insert(parsed.data);
  if (error) return uniqueError(error, formData);
  refreshPublic("catalog");
  if (!id) redirect("/admin/categories");
  refresh();
  return { ok: true, message: "Category saved." };
}

export async function toggleCategory(id: string, value: boolean) {
  const { supabase } = await adminDb();
  const { error } = await supabase.from("categories").update({ is_active: value }).eq("id", id);
  if (error) throw new Error(error.message);
  refreshPublic("catalog");
  refresh();
}

export async function deleteCategory(id: string) {
  const { supabase } = await adminDb();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshPublic("catalog");
  redirect("/admin/categories");
}
