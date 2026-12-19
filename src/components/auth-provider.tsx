"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { createBrowserClient } from "@/lib/supabase";
import { useToast } from "@/components/toast";

export type UserRole = "player" | "captain" | "organizer";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  phone: string | null;
  town: string | null;
  primary_game: string | null;
  upi_id: string | null;
  created_at: string;
}

interface AuthContextType {
  profile: Profile | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: {
    full_name: string;
    email: string;
    password: string;
    role: UserRole;
    phone?: string;
    town?: string;
    primary_game?: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { success, error: showError } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createBrowserClient();

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    // Restore session on mount
    supabase.auth.getSession().then(async ({ data, error }) => {
      if (error) {
        setIsLoading(false);
        return;
      }
      if (data.session?.user) {
        await loadProfile(data.session.user.id);
      }
      setIsLoading(false);
    });

    // Listen for auth state changes (sign in / sign out across tabs)
    const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        if (session?.user) await loadProfile(session.user.id);
      } else if (event === "SIGNED_OUT") {
        setProfile(null);
      }
    });
    return () => sub?.subscription.unsubscribe();
  }, [supabase]);

  const loadProfile = useCallback(async (userId: string) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (!error && data) {
      setProfile(data as Profile);
    }
  }, [supabase]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        showError(
          "Supabase not configured",
          "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local."
        );
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      success("Signed in");
    },
    [supabase, showError, success]
  );

  const signUp = useCallback(
    async (input: {
      full_name: string;
      email: string;
      password: string;
      role: UserRole;
      phone?: string;
      town?: string;
      primary_game?: string;
    }) => {
      if (!supabase) {
        showError(
          "Supabase not configured",
          "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local."
        );
        return;
      }

      const { error, data } = await supabase.auth.signUp({
        email: input.email,
        password: input.password,
        options: {
          data: {
            full_name: input.full_name,
            role: input.role,
            phone: input.phone ?? null,
            town: input.town ?? null,
            primary_game: input.primary_game ?? null,
          },
        },
      });
      if (error) throw error;

      if (data.user) {
        // Create the public profile row linked to auth.users
        const { error: profileError } = await supabase
          .from("profiles")
          .insert({
            id: data.user.id,
            full_name: input.full_name,
            email: input.email,
            role: input.role,
            phone: input.phone ?? null,
            town: input.town ?? null,
            primary_game: input.primary_game ?? null,
          });
        if (profileError) throw profileError;
      }

      success("Account created");
    },
    [supabase, showError, success]
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setProfile(null);
    success("Signed out");
  }, [supabase, showError, success]);

  const value: AuthContextType = { profile, isLoading, signIn, signUp, signOut };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}
