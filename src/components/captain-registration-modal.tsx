"use client";

import { useState, useCallback } from "react";
import { X, User, Phone, Mail, HelpCircle } from "lucide-react";
import { useToast } from "@/components/toast";
import {
  createTeam,
  uploadToStorage,
  registerCaptainForTournament,
} from "@/lib/db";

type Role = "captain" | "organizer" | "player";
interface RegForm {
  full_name: string;
  phone: string;
  town: string;
  game_interest: string;
  whatsapp_url: string;
  upi_id: string;
}

export function CaptainRegistrationModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { success, error: showError, loading: showLoading } = useToast();
  const [step, setStep] = useState<"form" | "success">("form");
  const [role, setRole] = useState<Role>("captain");
  const [form, setForm] = useState<Partial<RegForm>>({
    full_name: "",
    phone: "",
    town: "Kumbi",
    game_interest: "any",
    whatsapp_url: "",
    upi_id: "",
  });
  const [upiScreenshot, setUpiScreenshot] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const TOWNS: string[] = ["Kumbi", "Moirang", "Bishnupur", "Imphal"];
  const GAMES: { value: string; label: string }[] = [
    { value: "any", label: "Any / Not sure" },
    { value: "football", label: "Football (Turf)" },
    { value: "mlbb", label: "MLBB" },
    { value: "bgmi", label: "BGMI" },
  ];

  const handleSubmit = useCallback(
    async (d: { form: Partial<RegForm>; upiScreenshot: File | null }) => {
      const { form: f, upiScreenshot: file } = d;
      setSubmitting(true);
      showLoading("Registering captain…");

      try {
        let screenshotUrl: string | null = null;

        // Upload UPI QR screenshot to storage if provided
        if (file) {
          const upload = await uploadToStorage({
            bucket: "upi-proofs",
            file,
          });
          if (upload.error) {
            // Non-fatal: continue registration without screenshot
            console.warn("[turf-app] UPI screenshot upload failed:", upload.error);
          } else {
            screenshotUrl = upload.url;
          }
        }

        // V1 captain-only registration: create a team entry with payment pending
        const result = await createTeam({
          tournament_id: null, // no tournament yet — captain registers profile first
          name: `${f.full_name}'s Team`,
          town: f.town ?? "Kumbi",
          captain_name: f.full_name ?? "",
          captain_phone: f.phone ?? "",
          roster: null,
          payment_proof_url: screenshotUrl ?? undefined,
        });

        if (!result.ok) {
          throw new Error(result.error ?? "Registration failed");
        }

        showSuccessWithDismiss();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        showError("Registration failed", msg);
      } finally {
        setSubmitting(false);
      }
    },
    [showLoading, showError]
  );

  function showSuccessWithDismiss() {
    success(
      "Captain registered",
      "Your captain profile is ready — create or join a team in any arena."
    );
    setStep("success");
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="captain-reg-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md p-4 sm:p-6 mx-auto">
        <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
          <div className="flex items-center justify-between mb-6">
            <h2 id="captain-reg-title" className="text-xl font-bold text-white">
              Captain Registration
            </h2>
            <button onClick={onClose} className="text-white/50 hover:text-white">
              <X size={20} />
            </button>
          </div>

          {step === "form" ? (
            <RegistrationForm
              role={role}
              setRole={setRole}
              form={form}
              setForm={setForm}
              upiScreenshot={upiScreenshot}
              setUpiScreenshot={setUpiScreenshot}
              TOWNS={TOWNS}
              GAMES={GAMES}
              submitting={submitting}
              onSubmit={handleSubmit}
            />
          ) : (
            <SuccessScreen onClose={onClose} onRestart={() => setStep("form")} />
          )}
        </div>

        <p className="mt-4 text-center text-xs text-white/50">
          V1: captain-only registration. Your teammates join via WhatsApp — no extra accounts needed.
        </p>
      </div>
    </div>
  );
}

function RegistrationForm({
  role,
  setRole,
  form,
  setForm,
  upiScreenshot,
  setUpiScreenshot,
  TOWNS,
  GAMES,
  submitting,
  onSubmit,
}: {
  role: Role;
  setRole: (r: Role) => void;
  form: Partial<RegForm>;
  setForm: (f: Partial<RegForm>) => void;
  upiScreenshot: File | null;
  setUpiScreenshot: (f: File | null) => void;
  TOWNS: string[];
  GAMES: { value: string; label: string }[];
  submitting: boolean;
  onSubmit: (d: { form: Partial<RegForm>; upiScreenshot: File | null }) => void | Promise<void>;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ form, upiScreenshot });
      }}
      className="space-y-5"
    >
      <div className="flex gap-2">
        {["captain", "organizer", "player"].map((r) => (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={role === r}
            onClick={() => setRole(r as Role)}
            disabled={submitting}
            className={`flex-1 rounded-lg py-2.5 text-xs font-medium transition border ${
              role === r
                ? "bg-white text-black border-white"
                : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10"
            } ${submitting ? "opacity-60 pointer-events-none" : ""}`}
          >
            {r.charAt(0).toUpperCase() + r.slice(1)}
          </button>
        ))}
      </div>

      <InputField
        label="Full name"
        icon={<User size={16} />}
        value={form.full_name ?? ""}
        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
        placeholder="e.g. Thoiba Singh"
        disabled={submitting}
      />

      <InputField
        label="Phone (WhatsApp)"
        icon={<Phone size={16} />}
        value={form.phone ?? ""}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
        placeholder="+91 90000 00000"
        disabled={submitting}
      />

      <div className="space-y-2">
        <label className="block text-xs font-medium text-white/70">Town</label>
        <div className="flex gap-2">
          {TOWNS.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={form.town === t}
              onClick={() => setForm({ ...form, town: t })}
              disabled={submitting}
              className={`flex-1 rounded-lg py-2 text-xs font-medium transition border ${
                form.town === t
                  ? "bg-white text-black border-white"
                  : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10"
              } ${submitting ? "opacity-60 pointer-events-none" : ""}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-white/70">Primary game</label>
        <div className="flex gap-2">
          {GAMES.map((g) => (
            <button
              key={g.value}
              type="button"
              role="radio"
              aria-checked={form.game_interest === g.value}
              onClick={() => setForm({ ...form, game_interest: g.value as any })}
              disabled={submitting}
              className={`flex-1 rounded-lg py-2 text-xs font-medium transition border ${
                form.game_interest === g.value
                  ? "bg-white text-black border-white"
                  : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10"
              } ${submitting ? "opacity-60 pointer-events-none" : ""}`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <InputField
        label="UPI ID (for prize payouts)"
        icon={<Mail size={16} />}
        value={form.upi_id ?? ""}
        onChange={(e) => setForm({ ...form, upi_id: e.target.value })}
        placeholder="name@upi"
        disabled={submitting}
      />

      <div className="space-y-2">
        <label className="block text-xs font-medium text-white/70">
          UPI QR screenshot (organizers / paid tournaments)
        </label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={submitting}
            className={`flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-white/70 hover:bg-white/10 ${
              submitting ? "opacity-60 pointer-events-none" : ""
            }`}
            onClick={() => (document.getElementById("upi-file") as HTMLInputElement).click()}
          >
            Choose file
          </button>
          <input
            id="upi-file"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setUpiScreenshot(e.target.files?.[0] ?? null)}
          />
          {upiScreenshot && (
            <span className="text-xs text-emerald-400 flex items-center gap-1">
              <HelpCircle size={12} /> {upiScreenshot.name}
            </span>
          )}
        </div>
        <p className="text-xs text-white/50">
          Screenshot of your UPI QR code so organizers can verify payments.
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full btn-primary disabled:opacity-60 disabled:pointer-events-none"
      >
        {submitting ? "Registering…" : "Create Captain Account"}
      </button>
    </form>
  );
}

function InputField({
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  disabled,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-white/70">{label}</label>
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
          {Icon}
        </div>
        <input
          type="text"
          disabled={disabled}
          className={`w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 pl-9 text-white placeholder-white/30 focus:border-white/30 focus:outline-none transition ${
            disabled ? "opacity-60 cursor-not-allowed" : ""
          }`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}

function SuccessScreen({
  onClose,
  onRestart,
}: {
  onClose: () => void;
  onRestart: () => void;
}) {
  return (
    <div className="text-center space-y-5 py-4">
      <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
        <User size={28} />
      </div>
      <h3 className="text-lg font-bold text-white">Registered as Captain</h3>
      <p className="text-sm text-white/60">
        Your captain profile is ready. Create or join a team in any arena.
      </p>
      <div className="flex gap-3">
        <button onClick={onRestart} className="flex-1 btn-outline">
          Add another
        </button>
        <button onClick={onClose} className="flex-1 btn-primary">
          Done
        </button>
      </div>
    </div>
  );
}
