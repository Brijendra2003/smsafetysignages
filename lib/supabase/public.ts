import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, isSupabaseConfigured } from "../env";

let client: SupabaseClient | null = null;

/** Cookie-less anon client. Safe to call inside "use cache" scopes. */
export function createPublicClient() {
  if (!isSupabaseConfigured) return null;
  client ??= createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
