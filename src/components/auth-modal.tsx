"use client";

import { useState, useCallback } from "react";
import { X, Mail, Lock, User } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/components/toast";

export type UserRole = "player" | "organizer";

export function AuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { signIn, signUp, isLoading } = useAuth();
  const { success, error: showError } = useToast();
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [role, setRole] = useState<UserRole>("player");
  const [submitting, setSubmitting] = useState(false);

  // Sign up form state
  const [signUpForm, setSignUpForm] = useState<{
    full_name: string;
    email: string;
    password: string;
    phone: string;
    town: string;
    primary_game: string;
  }>({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    town: "Kumbi",
    primary_game: "any",
  });

  const TOWNS = ["Kumbi", "Moirang", "Bishnupur", "Imphal"];
  const GAMES = [
    { value: "any", label: "Any / Not sure" },
    { value: "turf", label: "Football (Turf)" },
    { value: "mlbb", label: "MLBB" },
    { value: "bgmi", label: "BGMI" },
  ];

  const handleSignIn = useCallback(
    async (email: string, password: string) => {
      setSubmitting(true);
      try {
        await signIn(email, password);
        onClose();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Sign in failed";
        showError("Sign in failed", msg);
      } finally {
        setSubmitting(false);
      }
    },
    [signIn, onClose, showError]
  );

  const handleSignUp = useCallback(async () => {
    setSubmitting(true);
    try {
      await signUp({
        full_name: signUpForm.full_name,
        email: signUpForm.email,
        password: signUpForm.password,
        role,
        phone: signUpForm.phone || undefined,
        town: signUpForm.town,
        primary_game: signUpForm.primary_game,
      });
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sign up failed";
      showError("Sign up failed", msg);
    } finally {
      setSubmitting(false);
    }
  }, [signUp, role, signUpForm, onClose, showError]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md p-4 sm:p-6 mx-auto">
        <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
          <div className="flex items-center justify-between mb-6">
            <h2 id="auth-title" className="text-xl font-bold text-white">
              {tab === "signin" ? "Sign in" : "Create account"}
            </h2>
            <button onClick={onClose} className="text-white/50 hover:text-white">
              <X size={20} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6">
            <button
              onClick={() => setTab("signin")}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition border ${
                tab === "signin"
                  ? "bg-white text-black border-white"
                  : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10"
              } ${submitting || isLoading ? "opacity-60 pointer-events-none" : ""}`}
            >
              Sign in
            </button>
            <button
              onClick={() => setTab("signup")}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition border ${
                tab === "signup"
                  ? "bg-white text-black border-white"
                  : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10"
              } ${submitting || isLoading ? "opacity-60 pointer-events-none" : ""}`}
            >
              Create account
            </button>
          </div>

          {tab === "signin" ? (
            <SignInForm onSubmit={handleSignIn} submitting={submitting || isLoading} />
          ) : (
            <SignUpForm
              form={signUpForm}
              setForm={setSignUpForm}
              role={role}
              setRole={setRole}
              onSubmit={handleSignUp}
              submitting={submitting || isLoading}
              TOWNS={TOWNS}
              GAMES={GAMES}
            />
          )}

          <p className="mt-6 text-center text-xs text-white/50">
            {tab === "signin"
              ? "Don't have an account? "
              : "Already have an account? "}
            <button
              onClick={() => setTab(tab === "signin" ? "signup" : "signin")}
              className="text-emerald-400 font-semibold hover:underline"
            >
              {tab === "signin" ? "Create one" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

function SignInForm({
  onSubmit,
  submitting,
}: {
  onSubmit: (email: string, password: string) => void | Promise<void>;
  submitting: boolean;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(email, password);
      }}
      className="space-y-4"
    >
      <div className="space-y-2">
        <label className="block text-xs font-medium text-white/70">Email</label>
        <div className="relative">
          <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
            className="w-full rounded-lg border border-white/10 bg-white/5 pl-9 pr-3 py-2.5 text-white placeholder-white/30 focus:border-white/30 focus:outline-none transition disabled:opacity-60"
            placeholder="you@example.com"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="block text-xs font-medium text-white/70">Password</label>
        <div className="relative">
          <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            className="w-full rounded-lg border border-white/10 bg-white/5 pl-9 pr-3 py-2.5 text-white placeholder-white/30 focus:border-white/30 focus:outline-none transition disabled:opacity-60"
            placeholder="••••••••"
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="w-full btn-primary disabled:opacity-60 disabled:pointer-events-none"
      >
        {submitting ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

function SignUpForm({
  form,
  setForm,
  role,
  setRole,
  onSubmit,
  submitting,
  TOWNS,
  GAMES,
}: {
  form: { email: string; password: string; full_name: string; phone: string; town: string; primary_game: string };
  setForm: React.Dispatch<React.SetStateAction<{ email: string; password: string; full_name: string; phone: string; town: string; primary_game: string }>>;
  role: UserRole;
  setRole: (r: UserRole) => void;
  onSubmit: () => void | Promise<void>;
  submitting: boolean;
  TOWNS: string[];
  GAMES: { value: string; label: string }[];
}) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div className="space-y-2">
        <label className="block text-xs font-medium text-white/70">Full name</label>
        <div className="relative">
          <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            disabled={submitting}
            className="w-full rounded-lg border border-white/10 bg-white/5 pl-9 pr-3 py-2.5 text-white placeholder-white/30 focus:border-white/30 focus:outline-none transition disabled:opacity-60"
            placeholder="e.g. Thoiba Singh"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="block text-xs font-medium text-white/70">Email</label>
        <div className="relative">
          <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            disabled={submitting}
            className="w-full rounded-lg border border-white/10 bg-white/5 pl-9 pr-3 py-2.5 text-white placeholder-white/30 focus:border-white/30 focus:outline-none transition disabled:opacity-60"
            placeholder="you@example.com"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="block text-xs font-medium text-white/70">Password</label>
        <div className="relative">
          <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            disabled={submitting}
            className="w-full rounded-lg border border-white/10 bg-white/5 pl-9 pr-3 py-2.5 text-white placeholder-white/30 focus:border-white/30 focus:outline-none transition disabled:opacity-60"
            placeholder="••••••••"
          />
        </div>
      </div>

      {/* Role picker */}
      <div className="space-y-2">
        <label className="block text-xs font-medium text-white/70">I am a</label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            role="radio"
            aria-checked={role === "player"}
            onClick={() => setRole("player")}
            disabled={submitting}
            className={`rounded-xl border p-4 text-center transition ${
              role === "player"
                ? "bg-white text-black border-white"
                : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10"
            } ${submitting ? "opacity-60 pointer-events-none" : ""}`}
          >
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-2">
              <User size={20} />
            </div>
            <div className="text-sm font-bold text-white">Player / Captain</div>
            <div className="text-xs text-white/50 mt-1">
              Browse tournaments, register teams, post scrims
            </div>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={role === "organizer"}
            onClick={() => setRole("organizer")}
            disabled={submitting}
            className={`rounded-xl border p-4 text-center transition ${
              role === "organizer"
                ? "bg-white text-black border-white"
                : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10"
            } ${submitting ? "opacity-60 pointer-events-none" : ""}`}
          >
            <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-2">
              <TrophyIcon />
            </div>
            <div className="text-sm font-bold text-white">Organizer</div>
            <div className="text-xs text-white/50 mt-1">
              Create & manage tournaments, verify payments
            </div>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-white/70">Town</label>
        <select
          value={form.town}
          onChange={(e) => setForm({ ...form, town: e.target.value })}
          disabled={submitting}
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:border-white/30 focus:outline-none disabled:opacity-60"
        >
          {TOWNS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-white/70">Primary game</label>
        <select
          value={form.primary_game}
          onChange={(e) => setForm({ ...form, primary_game: e.target.value })}
          disabled={submitting}
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white focus:border-white/30 focus:outline-none disabled:opacity-60"
        >
          {GAMES.map((g) => (
            <option key={g.value} value={g.value}>
              {g.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full btn-primary disabled:opacity-60 disabled:pointer-events-none"
      >
        {submitting ? "Creating account…" : "Create account"}
      </button>
      <p className="mt-3 text-center text-xs text-white/50">
        No UPI details needed now — add them later in the Organizer flow.
      </p>
    </form>
  );
}

function TrophyIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-6 w-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
      />
    </svg>
  );
}
