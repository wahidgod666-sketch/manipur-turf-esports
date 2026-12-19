import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const hasSupabase = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Log a clear, actionable error when Supabase env vars are missing.
 * Never hangs — callers fall back to mock data.
 */
if (!hasSupabase && typeof window !== "undefined") {
  console.error(
    "[turf-app] Supabase env vars missing. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local. " +
    "App will run on mock data until configured."
  );
}

/**
 * Server-side Supabase client (for Server Components / route handlers / Server Actions).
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
