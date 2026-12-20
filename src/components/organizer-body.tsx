"use client";

import { useCallback, useEffect, useState } from "react";
import { Trophy, Users, Copy, Clock, LogOut, Send, CheckCircle2, XCircle } from "lucide-react";
import { Nav } from "@/components/nav";
import { formatINR, feeSplit, TOWNS, type Team } from "@/lib/mock";
import { FeeSplitCalculator } from "@/components/fee-split-calculator";
import { useToast } from "@/components/toast";
import { updateTournamentSplits, verifyTeamPayment, getTeams, getTeamMembers } from "@/lib/db";
import { PaymentProofLightbox } from "@/components/payment-proof-lightbox";

interface OrganizerBodyProps {
  tournaments: Array<{
    id: string;
    title: string;
    arena: string;
    town: string;
    entry_fee: number;
    max_teams: number;
    prize_pct: number;
    organizer_pct: number;
    platform_pct: number;
    sponsor_bonus: number;
    status: string;
    upi_id: string | null;
  }>;
}

type RegTab = "registrations" | "tournaments";

interface RosterMember {
  ign: string;
  position: string | null;
  is_substitute: boolean;
}

export default function OrganizerBody({ tournaments }: OrganizerBodyProps) {
  const { success, info: showInfo, error: showError } = useToast();
  const [tab, setTab] = useState<RegTab>("registrations");

  /* ---------- Registrations (verification dashboard) state ---------- */
  const [teams, setTeams] = useState<Team[]>([]);
  const [membersByTeam, setMembersByTeam] = useState<Record<string, RosterMember[]>>({});
  const [registrationsLoading, setRegistrationsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [verifying, setVerifying] = useState<Set<string>>(new Set());
  const [proofOpen, setProofOpen] = useState(false);
  const [proofUrl, setProofUrl] = useState<string | null>(null);

  /* ---------- Tournaments tab state (existing feature) ---------- */
  const [selected, setSelected] = useState(tournaments[0] ?? null);
  const [splits, setSplits] = useState({
    pp: selected?.prize_pct ?? 85,
    org: selected?.organizer_pct ?? 10,
    plat: selected?.platform_pct ?? 5,
  });
  const [prizePool, setPrizePool] = useState(30000);
  const [savingSplits, setSavingSplits] = useState(false);

  const tournamentById = new Map(tournaments.map((t) => [t.id, t]));

  const copyToClipboard = useCallback(async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      success(`${label} copied`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      showError("Copy failed", msg);
    }
  }, [success, showError]);

  const loadRegistrations = useCallback(async () => {
    setRegistrationsLoading(true);
    try {
      const allTeams = await getTeams();
      setTeams(allTeams);
      const members: Record<string, RosterMember[]> = {};
      await Promise.all(
        allTeams.map(async (team) => {
          const raw = await getTeamMembers(team.id);
          members[team.id] = raw.map((m) => ({
            ign: m.ign,
            position: m.position ?? null,
            is_substitute: Boolean(m.is_substitute),
          }));
        })
      );
      setMembersByTeam(members);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      showError("Failed to load registrations", msg);
    } finally {
      setRegistrationsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations, refreshKey]);

  const rosterFor = useCallback((team: Team): RosterMember[] => {
    const fromTable = membersByTeam[team.id] ?? [];
    if (fromTable.length > 0) return fromTable;
    if (team.roster) {
      try {
        const parsed = JSON.parse(team.roster);
        const members = Array.isArray(parsed) ? parsed : parsed?.members ?? [];
        return members.map((m: any) => ({
          ign: m.ign ?? m.name ?? "",
          position: m.position ?? null,
          is_substitute: Boolean(m.isSubstitute ?? m.is_substitute),
        }));
      } catch {
        return [];
      }
    }
    return [];
  }, [membersByTeam]);

  const handleVerify = useCallback(
    async (teamId: string, status: "verified" | "rejected") => {
      setVerifying((prev) => new Set([...prev, teamId]));
      try {
        const result = await verifyTeamPayment({ team_id: teamId, status });
        if (!result.ok) {
          throw new Error(result.error ?? "Failed to update payment");
        }
        success(`Payment ${status}`, `Team payment marked as ${status}.`);
        setRefreshKey((k) => k + 1);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        showError("Verification failed", msg);
      } finally {
        setVerifying((prev) => {
          const next = new Set(prev);
          next.delete(teamId);
          return next;
        });
      }
    },
    [success, showError]
  );

  /* ---------- Existing: splits / tournaments tab logic ---------- */
  const saveSplits = useCallback(async () => {
    if (!selected) return;
    setSavingSplits(true);
    showInfo("Saving fee split…");

    try {
      const result = await updateTournamentSplits({
        tournament_id: selected.id,
        prize_pct: splits.pp,
        organizer_pct: splits.org,
        platform_pct: splits.plat,
      });

      if (!result.ok) {
        throw new Error(result.error ?? "Failed to save split");
      }

      success("Fee split saved", `Prize ${splits.pp}% / Organizer ${splits.org}% / Platform ${splits.plat}%`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      showError("Save failed", msg);
    } finally {
      setSavingSplits(false);
    }
  }, [selected, splits, success, showInfo, showError]);

  function setOrg(v: number) {
    setSplits((s) => ({ ...s, org: v }));
  }
  function setPlat(v: number) {
    setSplits((s) => ({ ...s, plat: v }));
  }

  const pendingCount = teams.filter((t) => t.payment_status === "pending").length;

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 pt-16 pb-24 md:pb-0">
        <div className="px-4 pt-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Trophy size={20} />
              </div>
              <h1 className="text-2xl font-bold text-white">Organizer Hub</h1>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5">
              <button
                onClick={() => setTab("registrations")}
                className={`px-4 py-2 text-xs font-medium transition ${
                  tab === "registrations"
                    ? "bg-white text-black"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Registrations
              </button>
              <button
                onClick={() => setTab("tournaments")}
                className={`px-4 py-2 text-xs font-medium transition ${
                  tab === "tournaments"
                    ? "bg-white text-black"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Tournaments
              </button>
            </div>
          </div>
          <p className="text-white/60 text-sm mb-8">
            Create tournaments, set transparent fee splits, and verify UPI payments in one tap.
          </p>

          {/* ================= Registrations tab ================= */}
          {tab === "registrations" && (
            <section className="mb-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-white">Team Registrations</h2>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                  pendingCount > 0
                    ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                    : "bg-white/10 text-white/40 border-white/10"
                }`}>
                  {pendingCount} pending
                </span>
              </div>

              {registrationsLoading ? (
                <div className="rounded-xl card border border-white/10 p-8 text-center">
                  <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-white/50 text-sm">Loading registrations…</p>
                </div>
              ) : teams.length === 0 ? (
                <div className="rounded-xl card border border-white/10 p-8 text-center">
                  <Users size={32} className="mx-auto mb-3 text-white/20" />
                  <p className="text-white/50 text-sm">No team registrations yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {teams
                    .slice()
                    .sort(
                      (a, b) =>
                        (b.payment_status === "pending" ? 1 : 0) -
                        (a.payment_status === "pending" ? 1 : 0)
                    )
                    .map((team) => {
                      const tournament = tournamentById.get(team.tournament_id);
                      const roster = rosterFor(team);
                      const isPending = team.payment_status === "pending";
                      return (
                        <RegistrationCard
                          key={team.id}
                          team={team}
                          tournament={tournament ?? undefined}
                          roster={roster}
                          isPending={isPending}
                          verifying={verifying.has(team.id)}
                          onVerify={(status) => handleVerify(team.id, status)}
                          onViewScreenshot={() => {
                            setProofUrl(team.payment_proof_url ?? null);
                            setProofOpen(true);
                          }}
                          copyToClipboard={copyToClipboard}
                        />
                      );
                    })}
                </div>
              )}
            </section>
          )}

          {/* ================= Tournaments tab ================= */}
          {tab === "tournaments" && (
            <>
              {/* Create tournament card */}
              <section className="mb-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Users size={18} className="text-indigo-400" />
                    <h2 className="text-lg font-bold text-white">Create Tournament</h2>
                  </div>
                </div>
                <div className="rounded-2xl card border border-white/10 p-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div className="bg-white/5 rounded-lg p-3">
                      <span className="text-white/40 block text-xs">Towns</span>
                      <span className="text-white font-semibold">{TOWNS.length - 1}</span>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <span className="text-white/40 block text-xs">Arenas</span>
                      <span className="text-white font-semibold">Turf • MLBB • BGMI</span>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <span className="text-white/40 block text-xs">Fee split</span>
                      <span className="text-white font-semibold">Transparent</span>
                    </div>
                  </div>
                  <p className="mt-4 text-xs text-white/50">
                    Captain-only registration. Every tournament shows the exact Prize Pool / Organizer /
                    Platform split and sponsor bonus.
                  </p>
                </div>
              </section>

              {/* Active tournaments */}
              <section className="mb-10">
                <h2 className="text-lg font-bold text-white mb-4">Your Tournaments</h2>
                <div className="space-y-3">
                  {tournaments.map((t) => (
                    <TournamentRow
                      key={t.id}
                      t={t}
                      onSelect={() => setSelected(t)}
                      copyToClipboard={copyToClipboard}
                    />
                  ))}
                  {tournaments.length === 0 && (
                    <div className="rounded-xl card border border-white/10 p-8 text-center">
                      <p className="text-white/50 text-sm">No tournaments created yet.</p>
                    </div>
                  )}
                </div>
              </section>

              {/* Fee Split Calculator */}
              <section className="mb-10">
                <h2 className="text-lg font-bold text-white mb-4">Fee Split Calculator</h2>
                <p className="text-xs text-white/50 mb-4">
                  Set how the gross pool divides among Prize Pool, Organizer, and Platform. Must total 100%.
                </p>
                {selected && (
                  <FeeSplitCalculator
                    tournament={{
                      title: selected.title,
                      entry_fee: selected.entry_fee,
                      max_teams: selected.max_teams,
                      prize_pct: splits.pp,
                      organizer_pct: splits.org,
                      platform_pct: splits.plat,
                      sponsor_bonus: selected.sponsor_bonus,
                    }}
                  />
                )}
                <div className="mt-6 grid grid-cols-3 gap-3">
                  <label className="flex flex-col items-center gap-1 text-xs cursor-pointer select-none group">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={splits.pp}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setSplits((s) => ({
                          ...s,
                          pp: v,
                          org: Math.max(0, s.org - Math.max(0, v - s.pp)),
                        }));
                      }}
                      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                    />
                    <span className={`text-white ${splits.pp === 0 ? "text-white/50" : ""}`}>
                      Prize Pool {splits.pp}%
                    </span>
                  </label>
                  <label className="flex flex-col items-center gap-1 text-xs cursor-pointer select-none group">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={splits.org}
                      onChange={(e) => setOrg(Number(e.target.value))}
                      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-400"
                    />
                    <span className={`text-white ${splits.org === 0 ? "text-white/50" : ""}`}>
                      Organizer {splits.org}%
                    </span>
                  </label>
                  <label className="flex flex-col items-center gap-1 text-xs cursor-pointer select-none group">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={splits.plat}
                      onChange={(e) => setPlat(Number(e.target.value))}
                      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-rose-400"
                    />
                    <span className={`text-white ${splits.plat === 0 ? "text-white/50" : ""}`}>
                      Platform {splits.plat}%
                    </span>
                  </label>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <button
                    className="flex-1 btn-outline text-xs disabled:opacity-60 disabled:pointer-events-none"
                    disabled={savingSplits || !selected}
                    onClick={saveSplits}
                  >
                    {savingSplits ? "Saving…" : "Save split for " + (selected?.title ?? "")}
                  </button>
                  <button
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70 hover:bg-white/10 transition"
                    onClick={() => {
                      if (!selected) return;
                      setSplits({
                        pp: selected.prize_pct,
                        org: selected.organizer_pct,
                        plat: selected.platform_pct,
                      });
                    }}
                  >
                    Reset
                  </button>
                </div>
              </section>

              {/* UPI verification */}
              <section>
                <h2 className="text-lg font-bold text-white mb-4">UPI Payment Verification</h2>
                <div className="rounded-2xl card border border-white/10 p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-white">One-tap UPI Verification</h3>
                      <p className="text-xs text-white/50 mt-1">
                        Captain uploads screenshot → Organizer taps approve/reject.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="flex-1 btn-outline text-xs"
                        onClick={() => showInfo("No pending UPI payments")}
                      >
                        Pending (0)
                      </button>
                      <button
                        className="flex-1 btn-primary text-xs"
                        onClick={() => showInfo("Verification queue is empty")}
                      >
                        Verify All
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          <PaymentProofLightbox
            open={proofOpen}
            onClose={() => setProofOpen(false)}
            url={proofUrl}
            title="Payment proof"
          />
        </div>
      </main>
    </div>
  );
}

function RegistrationCard({
  team,
  tournament,
  roster,
  isPending,
  verifying,
  onVerify,
  onViewScreenshot,
  copyToClipboard,
}: {
  team: Team;
  tournament?: OrganizerBodyProps["tournaments"][number];
  roster: RosterMember[];
  isPending: boolean;
  verifying: boolean;
  onVerify: (status: "verified" | "rejected") => void;
  onViewScreenshot: () => void;
  copyToClipboard: (text: string, label: string) => void;
}) {
  const statusColor: Record<string, string> = {
    pending: "bg-amber-500/20 text-amber-400 border-amber-500/40",
    verified: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
    rejected: "bg-rose-500/20 text-rose-400 border-rose-500/40",
  };

  return (
    <div className="rounded-xl card border p-4">
      <div className="flex items-center justify-between mb-2">
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
          tournament?.arena === "turf"
            ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
            : tournament?.arena === "mlbb"
            ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
            : "bg-rose-500/20 text-rose-400 border-rose-500/40"
        }`}>
          {tournament?.arena ?? "Turf"}
        </span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${statusColor[team.payment_status] ?? statusColor.pending}`}>
          {team.payment_status}
        </span>
      </div>
      <h3 className="text-sm font-bold text-white mb-1">{team.name}</h3>
      <p className="text-xs text-white/50 mb-3">
        {team.town} • {tournament?.title ?? "Tournament"}
      </p>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2">
          <Users size={14} className="text-white/40" />
          <span className="text-sm text-white font-semibold">{team.captain_name}</span>
          {team.captain_phone && (
            <a
              href={`https://wa.me/${team.captain_phone.replace(/\D/g, "")}`}
              className="text-xs text-emerald-400 hover:underline transition"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          )}
        </div>
        <div className="text-xs text-white/60">
          <span className="font-medium">Roster:</span>{" "}
          {roster.length > 0 ? (
            roster.map((m) => (
              <span key={m.ign} className="text-white/70">
                {m.ign}{m.position ? ` · ${m.position}` : ""} {m.is_substitute ? "(sub)" : ""}{" "}
              </span>
            ))
          ) : (
            <span className="text-white/40">Not available</span>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        {team.payment_proof_url ? (
          <button
            onClick={onViewScreenshot}
            className="flex-1 btn-outline text-xs disabled:opacity-60 disabled:pointer-events-none"
          >
            View Screenshot
          </button>
        ) : (
          <button className="flex-1 btn-outline text-xs disabled" disabled>
            No screenshot
          </button>
        )}
        {isPending && (
          <>
            <button
              onClick={() => onVerify("verified")}
              disabled={verifying}
              className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition disabled:opacity-60 ${
                verifying
                  ? "border-white/10 bg-white/5 text-white/50"
                  : "border-emerald-500 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-400"
              }`}
            >
              {verifying ? "Verifying…" : "Verify"}
            </button>
            <button
              onClick={() => onVerify("rejected")}
              disabled={verifying}
              className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition disabled:opacity-60 ${
                verifying
                  ? "border-white/10 bg-white/5 text-white/50"
                  : "border-rose-500 text-rose-400 hover:bg-rose-500/10 hover:text-rose-400"
              }`}
            >
              Reject
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function TournamentRow({
  t,
  onSelect,
  copyToClipboard,
}: {
  t: OrganizerBodyProps["tournaments"][number];
  onSelect: () => void;
  copyToClipboard: (text: string, label: string) => void;
}) {
  const split = feeSplit(t.entry_fee, t.max_teams, {
    pp: t.prize_pct,
    org: t.organizer_pct,
    plat: t.platform_pct,
  }, t.sponsor_bonus);

  return (
    <div className="rounded-xl card border border-white/10 p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-white/10 text-white`}>
            {t.arena}
          </span>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            t.status === "open" ? "bg-emerald-500/20 text-emerald-400" : "bg-white/10 text-white/40"
          }`}>
            {t.status}
          </span>
        </div>
        <span className="text-xs text-white/40">{t.town}</span>
      </div>
      <h3 className="text-sm font-bold text-white mb-1 cursor-pointer" onClick={onSelect}>
        {t.title}
      </h3>
      <div className="grid grid-cols-3 gap-2 text-xs mb-3">
        <div className="bg-white/5 rounded-lg p-2">
          <span className="text-white/40 block">Entry Fee</span>
          <span className="text-white font-semibold">{formatINR(t.entry_fee)}</span>
        </div>
        <div className="bg-white/5 rounded-lg p-2">
          <span className="text-white/40 block">To Organizer</span>
          <span className="text-white font-semibold">{formatINR(split.organizer)}</span>
        </div>
        <div className="bg-white/5 rounded-lg p-2">
          <span className="text-white/40 block">Platform</span>
          <span className="text-white font-semibold">{formatINR(split.platform)}</span>
        </div>
      </div>
      <div className="flex gap-2">
        <button className="flex-1 btn-outline text-xs" onClick={onSelect}>
          Manage
        </button>
        {t.upi_id ? (
          <button
            className="flex-1 btn-primary text-xs"
            onClick={() => {
              if (t.upi_id) copyToClipboard(t.upi_id, "UPI ID");
            }}
          >
            <Copy size={14} /> UPI: {t.upi_id}
          </button>
        ) : (
          <button className="flex-1 btn-outline text-xs" disabled>
            No UPI ID
          </button>
        )}
      </div>
    </div>
  );
}
