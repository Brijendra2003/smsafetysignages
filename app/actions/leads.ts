"use server";

import { isSupabaseConfigured } from "@/lib/env";
import { json, str, values } from "@/lib/form-data";
import { createPublicClient } from "@/lib/supabase/public";
import type { ActionState, QuoteItem } from "@/lib/types";
import { fieldErrors, leadSchema } from "@/lib/validation";

export async function submitLead(_prev: ActionState, formData: FormData): Promise<ActionState> {
  // Honeypot: bots fill every field. Pretend success so they don't retry.
  if (str(formData, "website")) return { ok: true, message: "Thank you! We'll get back to you shortly." };

  const parsed = leadSchema.safeParse({
    name: str(formData, "name"),
    phone: str(formData, "phone"),
    email: str(formData, "email"),
    company: str(formData, "company"),
    city: str(formData, "city"),
    subject: str(formData, "subject"),
    message: str(formData, "message"),
    source: str(formData, "source") || "contact",
    items: json<QuoteItem[]>(formData, "items", []),
  });

  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", errors: fieldErrors(parsed.error), values: values(formData) };
  }

  const db = createPublicClient();
  if (!isSupabaseConfigured || !db) {
    return {
      ok: false,
      message: "Our online form is being set up. Please call or WhatsApp us and we'll help right away.",
      values: values(formData),
    };
  }

  const { error } = await db.from("leads").insert({ ...parsed.data, status: "new" });
  if (error) {
    return { ok: false, message: "Something went wrong sending your enquiry. Please try again or call us.", values: values(formData) };
  }

  return { ok: true, message: "Thank you! Our team will call you back within one working day." };
}
