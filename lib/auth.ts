import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./env";
import { createSessionClient } from "./supabase/server";

export type Admin = { id: string; email: string; fullName: string };

/** Memoised per request. Returns null when signed out or not listed in admin_users. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  await connection();
  if (!isSupabaseConfigured) return null;
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  const { data: row } = await supabase.from("admin_users").select("full_name").eq("user_id", claims.sub).maybeSingle();
  if (!row) return null;
  const email = typeof claims.email === "string" ? claims.email : "";
  return { id: claims.sub, email, fullName: row.full_name || email };
});

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** Entry point for every admin read and action. */
export async function adminDb() {
  const admin = await requireAdmin();
  const supabase = await createSessionClient();
  return { admin, supabase };
}

export function safeNext(next: string | null | undefined) {
  if (!next || !next.startsWith("/admin") || next.startsWith("//")) return "/admin";
  return next;
}
