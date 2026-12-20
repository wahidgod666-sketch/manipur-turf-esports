"use client";

import { useState, useCallback } from "react";
import { X, Mail, Lock, User, Phone, MapPin, Gamepad2, Target, Football, ArrowLeft, Plus, Trash2, Upload } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/components/toast";
import { createTeam, createTeamMember } from "@/lib/db";
import { withTimeout } from "@/lib/helpers";
import { uploadToStorage } from "@/lib/storage";

type Role = "player" | "captain" | "organizer";
type Sport = "mlbb" | "bgmi" | "football";
type Step = 1 | 2 | 3 | 4;

interface MemberForm {
  ign: string;
  idField: string;   // MLBB Game ID / BGMI Character ID
  server: string;    // MLBB server
  name: string;      // Football player name
  phone: string;     // Football phone
  position: string;  // Football position
  isSubstitute: boolean;
  orderIndex: number;
}

const TOWNS: string[] = ["Kumbi", "Moirang", "Bishnupur", "Imphal"];

const ROLE_LABELS: Record<Role, { label: string; desc: string; icon: React.ReactNode }> = {
  player: {
    label: "Player",
    desc: "Join tournaments, post scrims, play for fun",
    icon: <User size={24} className="text-emerald-400" />,
  },
  captain: {
    label: "Captain",
    desc: "Build a team, lead your squad, manage roster",
    icon: <Football size={24} className="text-amber-400" />,
  },
  organizer: {
    label: "Organizer",
    desc: "Create tournaments, verify payments, run brackets",
    icon: <MapPin size={24} className="text-rose-400" />,
  },
};

const SPORT_LABELS: Record<Sport, { label: string; icon: React.ReactNode }> = {
  mlbb: { label: "MLBB", icon: <Gamepad2 size={24} className="text-amber-400" /> },
  bgmi: { label: "BGMI", icon: <Target size={24} className="text-rose-400" /> },
  football: { label: "Football (Turf)", icon: <Football size={24} className="text-emerald-400" /> },
};

const baseCard = "flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition";
const selectedCard = "bg-white text-black border-white shadow-lg";
const unselectedCard = "bg-white/5 text-white/60 border-white/10 hover:bg-white/10";
const disabledOverlay = "opacity-60 pointer-events-none";
const baseIcon = "w-10 h-10 rounded-full flex items-center justify-center mx-auto";
const selectedIcon = "bg-white text-black";
const unselectedIcon = "bg-white/10 text-white/60";
const baseTown = "flex-1 rounded-lg py-2 text-xs font-medium transition border";
const selectedTown = "bg-white text-black border-white";
const unselectedTown = "bg-white/5 text-white/60 border-white/10 hover:bg-white/10";

export function CaptainRegistrationModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { signUp, isLoading: authLoading } = useAuth();
  const { success, error: showError, loading: showLoading, dismiss } = useToast();

  const [step, setStep] = useState<Step>(1);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Role + Basic Info
  const [role, setRole] = useState<Role | null>(null);
  const [basicInfo, setBasicInfo] = useState({
    fullName: "",
    phone: "",
    town: TOWNS[0],
    email: "",
    password: "",
  });

  // Step 2: Team Setup (Captain only)
  const [teamName, setTeamName] = useState("");
  const [sport, setSport] = useState<Sport | null>(null);

  // Step 3: Roster (Captain only)
  const [members, setMembers] = useState<MemberForm[]>([]);

  // Step 4: Payment proof (optional — upload never blocks registration)
  const [paymentProof, setPaymentProof] = useState<File | null>(null);

  const maxMain = sport === "mlbb" ? 5 : sport === "bgmi" ? 4 : 7;
  const minMain = sport === "mlbb" ? 5 : sport === "bgmi" ? 4 : 5;
  const mainCount = members.filter((m) => !m.isSubstitute).length;

  const disabled = submitting || authLoading;

  // ------------------------------------------------------------------
  // Submit handler — with explicit timeout and finally reset
  // ------------------------------------------------------------------
  const handleSubmit = useCallback(async () => {
    setSubmitting(true);
    const loadingId = showLoading("Creating account…");

    try {
      // Step 0: Optionally upload the UPI payment screenshot.
      // Failure here is graceful — it never blocks registration.
      let paymentProofUrl: string | null = null;
      if (paymentProof) {
        const upload = await withTimeout(
          uploadToStorage({ bucket: "upi-proofs", file: paymentProof }),
          15000
        );
        if (upload.error) {
          showError("Payment proof upload failed", upload.error);
        } else if (upload.url) {
          paymentProofUrl = upload.url;
        }
      }

      // Step A: Sign up via Supabase Auth (creates auth user + profile)
      await withTimeout(
        signUp({
          email: basicInfo.email,
          password: basicInfo.password,
          full_name: basicInfo.fullName,
          phone: basicInfo.phone,
          town: basicInfo.town,
          role: role!,
          primary_game: sport ?? undefined,
        }),
        15000
      );

      let teamId: string | null = null;

      // Step B: If Captain, create the team
      if (role === "captain") {
        const teamResult = await withTimeout(
          createTeam({
            tournament_id: null,
            name: teamName,
            town: basicInfo.town,
            captain_name: basicInfo.fullName,
            captain_phone: basicInfo.phone,
            payment_proof_url: paymentProofUrl,
            roster: JSON.stringify({
              sport,
              members: members.map((m) => ({
                ign: m.ign,
                idField: m.idField,
                server: m.server,
                name: m.name,
                phone: m.phone,
                position: m.position,
                isSubstitute: m.isSubstitute,
              })),
            }),
          }),
          15000
        );

        if (!teamResult.ok) {
          throw new Error(teamResult.error ?? "Failed to create team");
        }
        teamId = teamResult.data?.id ?? null;

        // Step C: Add each roster member
        for (let i = 0; i < members.length; i++) {
          const m = members[i];
          await withTimeout(
            createTeamMember({
              team_id: teamId!,
              sport: sport!,
              ign: m.ign,
              game_id: m.idField || null,
              server: m.server || null,
              character_id: sport === "bgmi" ? m.idField || null : null,
              phone: m.phone || null,
              position: m.position || null,
              is_substitute: m.isSubstitute,
              order_index: m.orderIndex,
            }),
            15000
          );
        }
      }

      // Dismiss loading toast, show success
      dismiss(loadingId);
      success("Registered", "Your account and team are ready.");
      setSubmitting(false);
      setPaymentProof(null);
      onClose();
    } catch (err: unknown) {
      dismiss(loadingId);
      const msg = err instanceof Error ? err.message : "Registration failed";
      showError("Registration failed", msg);
    } finally {
      setSubmitting(false);
    }
  }, [
    step,
    role,
    sport,
    teamName,
    basicInfo,
    members,
    paymentProof,
    signUp,
    showLoading,
    dismiss,
    success,
    showError,
  ]);

  const isStepValid = useCallback((): boolean => {
    if (step === 1) {
      if (!role) return false;
      if (!basicInfo.fullName.trim()) return false;
      if (!basicInfo.phone.trim()) return false;
      if (!basicInfo.email.trim()) return false;
      if (!basicInfo.password.trim()) return false;
      return true;
    }
    if (step === 2 && role === "captain") {
      if (!teamName.trim()) return false;
      if (!sport) return false;
      return true;
    }
    if (step === 3 && role === "captain") {
      if (mainCount < minMain) return false;
      return members.every((m) => m.ign.trim());
    }
    return true;
  }, [step, role, sport, teamName, basicInfo, members, mainCount, minMain]);

  if (!open) return null;

  const progress = ((step - 1) / 3) * 100;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reg-wizard-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md p-4 sm:p-6 mx-auto">
        <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[92vh]">
          <div className="flex items-center justify-between mb-6">
            <h2 id="reg-wizard-title" className="text-xl font-bold text-white">
              Create Account
            </h2>
            <button onClick={onClose} className="text-white/50 hover:text-white">
              <X size={20} />
            </button>
          </div>

          {/* Progress indicator */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-white/40 mb-2">
              <span>Step 1 of 4</span>
              <span>Step 2 of 4</span>
              <span>Step 3 of 4</span>
              <span>Step 4 of 4</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-400 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* ============ STEP 1: Role & Basic Info ============ */}
          {step === 1 && (
            <div className="space-y-5">
              <h3 className="text-sm font-bold text-white/90">1. Who are you?</h3>
              <p className="text-xs text-white/50">
                Choose your role. You can change this later in settings.
              </p>
              <div className="grid grid-cols-3 gap-3">
                {["player", "captain", "organizer"].map((r) => {
                  const selected = role === r;
                  const info = ROLE_LABELS[r as Role];
                  const cardClass =
                    baseCard +
                    " " +
                    (selected ? selectedCard : unselectedCard) +
                    (disabled ? " " + disabledOverlay : "");
                  const iconClass =
                    baseIcon + " " + (selected ? selectedIcon : unselectedIcon);
                  return (
                    <button
                      key={r}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setRole(r as Role)}
                      disabled={disabled}
                      className={cardClass}
                    >
                      <div className={iconClass}>
                        {info.icon}
                      </div>
                      <span className="text-sm font-bold">{info.label}</span>
                      <span className="text-xs">{info.desc}</span>
                    </button>
                  );
                })}
              </div>

              {role && (
                <>
                  <InputField
                    label="Full name"
                    icon={<User size={16} />}
                    value={basicInfo.fullName}
                    onChange={(e) => setBasicInfo({ ...basicInfo, fullName: e.target.value })}
                    placeholder="e.g. Thoiba Singh"
                    disabled={disabled}
                  />
                  <InputField
                    label="Phone (WhatsApp)"
                    icon={<Phone size={16} />}
                    value={basicInfo.phone}
                    onChange={(e) => setBasicInfo({ ...basicInfo, phone: e.target.value })}
                    placeholder="+91 90000 00000"
                    disabled={disabled}
                  />
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-white/70">Town</label>
                    <div className="flex gap-2">
                      {TOWNS.map((t) => {
                        const selectedTownVal = basicInfo.town === t;
                        const townClass =
                          baseTown +
                          " " +
                          (selectedTownVal ? selectedTown : unselectedTown) +
                          (disabled ? " " + disabledOverlay : "");
                        return (
                          <button
                            key={t}
                            type="button"
                            role="radio"
                            aria-checked={selectedTownVal}
                            onClick={() => setBasicInfo({ ...basicInfo, town: t })}
                            disabled={disabled}
                            className={townClass}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <InputField
                    label="Email"
                    icon={<Mail size={16} />}
                    type="email"
                    value={basicInfo.email}
                    onChange={(e) => setBasicInfo({ ...basicInfo, email: e.target.value })}
                    placeholder="you@example.com"
                    disabled={disabled}
                  />
                  <InputField
                    label="Password"
                    icon={<Lock size={16} />}
                    type="password"
                    value={basicInfo.password}
                    onChange={(e) => setBasicInfo({ ...basicInfo, password: e.target.value })}
                    placeholder="••••••••"
                    disabled={disabled}
                  />
                </>
              )}

              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setStep(2)}
                  disabled={!isStepValid() || disabled}
                  className="btn-primary disabled:opacity-60 disabled:pointer-events-none"
                >
                  {disabled ? "Loading…" : "Next →"}
                </button>
              </div>
            </div>
          )}

          {/* ============ STEP 2: Team Setup (Captain) ============ */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-white/90">2. Team Setup</h3>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-white/60 hover:text-white flex items-center gap-1"
                >
                  <ArrowLeft size={14} /> Back
                </button>
              </div>
              <p className="text-xs text-white/50">
                Give your team a name and pick your main game.
              </p>
              <InputField
                label="Team name"
                icon={<User size={16} />}
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g. Loktak Strikers"
                disabled={disabled}
              />
              <div className="space-y-2">
                <label className="block text-xs font-medium text-white/70">Game / Sport</label>
                <div className="grid grid-cols-3 gap-3">
                  {["mlbb", "bgmi", "football"].map((s) => {
                    const selected = sport === s;
                    const info = SPORT_LABELS[s as Sport];
                    const cardClass =
                      baseCard +
                      " " +
                      (selected ? selectedCard : unselectedCard) +
                      (disabled ? " " + disabledOverlay : "");
                    const iconClass =
                      baseIcon + " " + (selected ? selectedIcon : unselectedIcon);
                    return (
                      <button
                        key={s}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setSport(s as Sport)}
                        disabled={disabled}
                        className={cardClass}
                      >
                        <div className={iconClass}>
                          {info.icon}
                        </div>
                        <span className="text-sm font-bold">{info.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-white/60 hover:text-white"
                >
                  ← Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!teamName.trim() || !sport || disabled}
                  className="btn-primary disabled:opacity-60 disabled:pointer-events-none"
                >
                  {disabled ? "Loading…" : "Next →"}
                </button>
              </div>
            </div>
          )}

          {/* ============ STEP 3: Roster Builder (Captain) ============ */}
          {step === 3 && sport && (
            <div className="space-y-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-white/90">3. Build Your Roster</h3>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs text-white/60 hover:text-white flex items-center gap-1"
                >
                  <ArrowLeft size={14} /> Back
                </button>
              </div>
              <p className="text-xs text-white/50">
                Add your squad.{" "}
                <span className="text-emerald-400">{minMain} main players required.</span>
              </p>

              <div className="space-y-3">
                {members.map((m, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-white/10 bg-white/5 p-3"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold text-white/70">
                        Player {i + 1}{m.isSubstitute ? " (Sub)" : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setMembers(members.filter((_, j) => j !== i))
                        }
                        disabled={disabled}
                        className="text-white/40 hover:text-white"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    {sport === "mlbb" && (
                      <div className="grid grid-cols-2 gap-3">
                        <InputField
                          label="In-Game Name (IGN)"
                          value={m.ign}
                          onChange={(e) =>
                            setMembers(
                              members.map((mm, idx) =>
                                idx === i ? { ...mm, ign: e.target.value } : mm
                              )
                            )
                          }
                          disabled={disabled}
                        />
                        <InputField
                          label="Game ID"
                          value={m.idField}
                          onChange={(e) =>
                            setMembers(
                              members.map((mm, idx) =>
                                idx === i ? { ...mm, idField: e.target.value } : mm
                              )
                            )
                          }
                          disabled={disabled}
                        />
                        <InputField
                          label="Server"
                          value={m.server}
                          onChange={(e) =>
                            setMembers(
                              members.map((mm, idx) =>
                                idx === i ? { ...mm, server: e.target.value } : mm
                              )
                            )
                          }
                          disabled={disabled}
                        />
                      </div>
                    )}
                    {sport === "bgmi" && (
                      <div className="grid grid-cols-2 gap-3">
                        <InputField
                          label="In-Game Name (IGN)"
                          value={m.ign}
                          onChange={(e) =>
                            setMembers(
                              members.map((mm, idx) =>
                                idx === i ? { ...mm, ign: e.target.value } : mm
                              )
                            )
                          }
                          disabled={disabled}
                        />
                        <InputField
                          label="Character ID"
                          value={m.idField}
                          onChange={(e) =>
                            setMembers(
                              members.map((mm, idx) =>
                                idx === i ? { ...mm, idField: e.target.value } : mm
                              )
                            )
                          }
                          disabled={disabled}
                        />
                      </div>
                    )}
                    {sport === "football" && (
                      <div className="grid grid-cols-2 gap-3">
                        <InputField
                          label="Player Name"
                          value={m.name}
                          onChange={(e) =>
                            setMembers(
                              members.map((mm, idx) =>
                                idx === i ? { ...mm, name: e.target.value } : mm
                              )
                            )
                          }
                          disabled={disabled}
                        />
                        <InputField
                          label="Phone"
                          value={m.phone}
                          onChange={(e) =>
                            setMembers(
                              members.map((mm, idx) =>
                                idx === i ? { ...mm, phone: e.target.value } : mm
                              )
                            )
                          }
                          disabled={disabled}
                        />
                        <InputField
                          label="Position"
                          value={m.position}
                          onChange={(e) =>
                            setMembers(
                              members.map((mm, idx) =>
                                idx === i ? { ...mm, position: e.target.value } : mm
                              )
                            )
                          }
                          disabled={disabled}
                        />
                      </div>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={m.isSubstitute}
                        onChange={() =>
                          setMembers(
                            members.map((mm, idx) =>
                              idx === i
                                ? { ...mm, isSubstitute: !mm.isSubstitute }
                                : mm
                            )
                          )
                        }
                        disabled={disabled}
                        className="rounded bg-white/5 border-white/10 text-emerald-400 focus:ring-emerald-400"
                      />
                      <label className="text-xs text-white/60 cursor-pointer">
                        Mark as substitute
                      </label>
                    </div>
                  </div>
                ))}

                {mainCount < maxMain && (
                  <button
                    type="button"
                    onClick={() =>
                      setMembers([
                        ...members,
                        {
                          ign: "",
                          idField: "",
                          server: "",
                          name: "",
                          phone: "",
                          position: "",
                          isSubstitute: mainCount >= minMain,
                          orderIndex: members.length,
                        },
                      ])
                    }
                    disabled={disabled}
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-left text-emerald-400 hover:bg-white/10 transition flex items-center gap-2 disabled:opacity-60"
                  >
                    <Plus size={14} /> Add player
                  </button>
                )}

                {mainCount >= maxMain && (
                  <p className="text-xs text-emerald-400 text-center">
                    Roster full ({maxMain} main players).
                  </p>
                )}
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs text-white/60 hover:text-white"
                >
                  ← Back
                </button>
                <button
                  onClick={() => setStep(4)}
                  disabled={!isStepValid() || disabled}
                  className="btn-primary disabled:opacity-60 disabled:pointer-events-none"
                >
                  {disabled ? "Loading…" : "Review →"}
                </button>
              </div>
            </div>
          )}

          {/* ============ STEP 4: Payment Proof & Confirm ============ */}
          {step === 4 && (
            <div className="space-y-5">
              <h3 className="text-sm font-bold text-white/90">4. Payment Proof & Confirm</h3>
              <p className="text-xs text-white/50">
                Upload your UPI payment screenshot (optional) and confirm your registration.
              </p>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-bold text-white/70">Role</span>
                  <span className="text-xs text-white">{ROLE_LABELS[role!].label}</span>
                </div>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-bold text-white/70">Name</span>
                  <span className="text-xs text-white">{basicInfo.fullName}</span>
                </div>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-bold text-white/70">Phone</span>
                  <span className="text-xs text-white">{basicInfo.phone}</span>
                </div>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-bold text-white/70">Town</span>
                  <span className="text-xs text-white">{basicInfo.town}</span>
                </div>
                {role === "captain" && sport && (
                  <>
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-xs font-bold text-white/70">Team</span>
                      <span className="text-xs text-white">{teamName}</span>
                    </div>
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-xs font-bold text-white/70">Sport</span>
                      <span className="text-xs text-white">
                        {SPORT_LABELS[sport].label}
                      </span>
                    </div>
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-xs font-bold text-white/70">Roster</span>
                      <span className="text-xs text-white">
                        {mainCount} main player{mainCount === 1 ? "" : "s"}{members.filter((m) => m.isSubstitute).length > 0 ? ` + ${members.filter((m) => m.isSubstitute).length} sub` : ""}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {role === "captain" && (
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-white/70">UPI payment screenshot (optional)</label>
                  <div className="relative">
                    <button
                      type="button"
                      disabled={disabled}
                      className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-left text-white/70 hover:bg-white/10 transition disabled:opacity-60 flex items-center justify-center gap-2"
                      onClick={() => (document.getElementById("upi-proof") as HTMLInputElement).click()}
                    >
                      <Upload size={14} />
                      {paymentProof ? `Screenshot: ${paymentProof.name}` : "Upload screenshot"}
                    </button>
                    <input
                      id="upi-proof"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={disabled}
                      onChange={(e) => setPaymentProof(e.target.files?.[0] ?? null)}
                    />
                  </div>
                  {paymentProof && (
                    <p className="text-xs text-emerald-400">
                      Screenshot will be uploaded with your registration.
                    </p>
                  )}
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setStep(role === "captain" ? 3 : 1)}
                  className="flex-1 btn-outline disabled:opacity-60 disabled:pointer-events-none"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={disabled}
                  className="flex-1 btn-primary disabled:opacity-60 disabled:pointer-events-none"
                >
                  {submitting ? "Registering…" : "Confirm & Register"}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

function InputField({
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  disabled,
  type,
}: {
  label: string;
  icon?: React.ReactNode;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  type?: string;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-white/70">{label}</label>
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
            {Icon}
          </div>
        )}
        <input
          type={type ?? "text"}
          disabled={disabled}
          className={`w-full rounded-lg border border-white/10 bg-white/5 ${Icon ? "pl-9" : "pl-3"} pr-3 py-2.5 text-white placeholder-white/30 focus:border-white/30 focus:outline-none transition disabled:opacity-60 cursor-not-allowed`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}
