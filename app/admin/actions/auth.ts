"use server";

import { redirect } from "next/navigation";
import { safeNext } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { str } from "@/lib/form-data";
import { createSessionClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";

export async function signIn(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return { ok: false, message: "Supabase is not configured. Add the keys to .env.local first." };
  const email = str(formData, "email");
  const password = str(formData, "password");
  if (!email || !password) return { ok: false, message: "Enter your email and password.", values: { email } };

  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { ok: false, message: "Incorrect email or password.", values: { email } };

  const { data: admin } = await supabase.from("admin_users").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!admin) {
    await supabase.auth.signOut();
    return { ok: false, message: "This account does not have admin access.", values: { email } };
  }

  redirect(safeNext(str(formData, "next")));
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await createSessionClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
