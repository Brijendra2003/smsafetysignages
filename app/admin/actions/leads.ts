"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { leadUpdateSchema } from "@/lib/admin-validation";
import { adminDb } from "@/lib/auth";
import { json, str, values } from "@/lib/form-data";
import { LEAD_STATUSES, type ActionState, type LeadStatus, type QuoteItem } from "@/lib/types";
import { fieldErrors, leadSchema } from "@/lib/validation";

export async function updateLead(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await adminDb();
  const parsed = leadUpdateSchema.safeParse({ status: str(formData, "status"), notes: str(formData, "notes") });
  if (!parsed.success) return { ok: false, message: "Please fix the errors.", errors: fieldErrors(parsed.error) };
  const { error } = await supabase.from("leads").update(parsed.data).eq("id", id);
  if (error) return { ok: false, message: error.message };
  refresh();
  return { ok: true, message: "Lead updated." };
}

export async function setLeadStatus(id: string, status: string) {
  if (!LEAD_STATUSES.includes(status as LeadStatus)) throw new Error("Invalid status");
  const { supabase } = await adminDb();
  const { error } = await supabase.from("leads").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function createLead(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await adminDb();
  const parsed = leadSchema.safeParse({
    name: str(formData, "name"),
    phone: str(formData, "phone"),
    email: str(formData, "email"),
    company: str(formData, "company"),
    city: str(formData, "city"),
    subject: str(formData, "subject"),
    message: str(formData, "message"),
    source: "manual",
    items: json<QuoteItem[]>(formData, "items", []),
  });
  if (!parsed.success) return { ok: false, message: "Please fix the errors.", errors: fieldErrors(parsed.error), values: values(formData) };
  const { data, error } = await supabase
    .from("leads")
    .insert({ ...parsed.data, status: "new", notes: str(formData, "notes") || null })
    .select("id")
    .single();
  if (error) return { ok: false, message: error.message, values: values(formData) };
  redirect(`/admin/leads/${data.id}`);
}

export async function deleteLead(id: string) {
  const { supabase } = await adminDb();
  const { error } = await supabase.from("leads").delete().eq("id", id);
  if (error) throw new Error(error.message);
  redirect("/admin/leads");
}
