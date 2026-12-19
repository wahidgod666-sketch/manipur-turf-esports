import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const hasSupabase = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Server-side Supabase client (for Server Components / route handlers).
 * Returns null when env vars are missing so the app can fall back to mock data.
 */
export function createServerClient(): SupabaseClient | null {
  if (!hasSupabase) return null;
  return createClient(supabaseUrl!, supabaseAnonKey!);
}

/**
 * Browser-side Supabase client (for Client Components / event handlers).
 * Returns null when env vars are missing so the app can fall back to mock data.
 */
export function createBrowserClient(): SupabaseClient | null {
  if (!hasSupabase || typeof window === "undefined") return null;
  return createClient(supabaseUrl!, supabaseAnonKey!);
}

export const MOCK = "__MOCK__";
