"use client";

import { useState } from "react";
import { Trophy, Users } from "lucide-react";
import { Nav } from "@/components/nav";
import { formatINR, feeSplit, TOWNS } from "@/lib/mock";
import { FeeSplitCalculator } from "@/components/fee-split-calculator";
import { CaptainRegistrationModal } from "@/components/captain-registration-modal";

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

export default function OrganizerBody({ tournaments }: OrganizerBodyProps) {
  const [registerOpen, setRegisterOpen] = useState(false);
  const [selected, setSelected] = useState(tournaments[0] ?? null);
  const [splits, setSplits] = useState({
    pp: selected?.prize_pct ?? 85,
    org: selected?.organizer_pct ?? 10,
    plat: selected?.platform_pct ?? 5,
  });
  const [prizePool, setPrizePool] = useState(30000);

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1">
        <div className="px-4 pt-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-6">
            <div className={`w-8 h-8 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400`}>
              <Trophy size={20} />
            </div>
            <h1 className="text-2xl font-bold text-white">Organizer Hub</h1>
          </div>
          <p className="text-white/60 text-sm mb-8">
            Create tournaments, set transparent fee splits, and verify UPI payments in one tap.
          </p>

          {/* Create tournament card */}
          <section className="mb-10">
            <div className="rounded-2xl card border border-white/10 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users size={18} className="text-indigo-400" />
                  <h2 className="text-lg font-bold text-white">Create Tournament</h2>
                </div>
              </div>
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
                <TournamentRow key={t.id} t={t} onSelect={() => setSelected(t)} />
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
                  <button className="flex-1 btn-outline text-xs">Pending (0)</button>
                  <button className="flex-1 btn-primary text-xs">Verify All</button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <CaptainRegistrationModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
    </div>
  );

  function setOrg(v: number) {
    setSplits((s) => ({ ...s, org: v }));
  }
  function setPlat(v: number) {
    setSplits((s) => ({ ...s, plat: v }));
  }
}

function TournamentRow({
  t,
  onSelect,
}: {
  t: OrganizerBodyProps["tournaments"][number];
  onSelect: () => void;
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
        {t.upi_id && (
          <button className="flex-1 btn-primary text-xs">
            UPI: {t.upi_id}
          </button>
        )}
      </div>
    </div>
  );
}
