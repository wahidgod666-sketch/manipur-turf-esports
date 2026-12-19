"use client";

import { useState } from "react";
import { Target, Users, Upload } from "lucide-react";
import { Nav } from "@/components/nav";
import { arenaColor, formatINR } from "@/lib/mock";
import { CaptainRegistrationModal } from "@/components/captain-registration-modal";

interface BgmiBodyProps {
  tournaments: Array<{
    id: string;
    title: string;
    town: string;
    entry_fee: number;
    max_teams: number;
    prize_pct: number;
    status: string;
  }>;
  teams: Array<{
    id: string;
    tournament_id: string;
    name: string;
    bgmi_points: number;
    bgmi_finishes: number;
  }>;
}

export default function BgmiBody({ tournaments, teams }: BgmiBodyProps) {
  const [registerOpen, setRegisterOpen] = useState(false);

  // Build standings from teams in BGMI tournaments, sorted by points then finishes
  const bgmiTeamIds = new Set(tournaments.map((t) => t.id));
  const standings = teams
    .filter((t) => bgmiTeamIds.has(t.tournament_id))
    .sort((a, b) => b.bgmi_points - a.bgmi_points || b.bgmi_finishes - a.bgmi_finishes)
    .map((t, i) => ({
      rank: i + 1,
      squad: t.name,
      placement: t.bgmi_points,
      kills: t.bgmi_finishes,
      total: t.bgmi_points * 2 + t.bgmi_finishes,
    }));

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1">
        <div className="px-4 pt-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-6">
            <div className={`w-8 h-8 rounded-xl bg-rose-500/20 flex items-center justify-center text-rose-400`}>
              <Target size={20} />
            </div>
            <h1 className="text-2xl font-bold text-white">BGMI Arena</h1>
          </div>
          <p className="text-white/60 text-sm mb-8">
            Squad points table (placement + finish points auto-sort) and end-game screenshot proof.
          </p>

          {/* Tournaments */}
          <section className="mb-10">
            <h2 className="text-lg font-bold text-white mb-4">Tournaments</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tournaments.map((t) => (
                <TournamentCard key={t.id} t={t} />
              ))}
              {tournaments.length === 0 && (
                <div className="col-span-2 rounded-xl card border border-white/10 p-8 text-center">
                  <p className="text-white/50 text-sm">No BGMI tournaments yet.</p>
                </div>
              )}
            </div>
          </section>

          {/* Squad points table */}
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">Squad Standings</h2>
              <span className="text-xs text-white/50">Auto-sorted by total points</span>
            </div>
            <div className="rounded-xl card border border-white/10 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5">
                    <th className="px-4 py-3 text-white/60 font-semibold">#</th>
                    <th className="px-4 py-3 text-white/60 font-semibold">Squad</th>
                    <th className="px-4 py-3 text-white/60 font-semibold text-right">Placement</th>
                    <th className="px-4 py-3 text-white/60 font-semibold text-right">Finishes</th>
                    <th className="px-4 py-3 text-white/60 font-semibold text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {standings.map((s) => (
                    <tr key={s.rank} className="hover:bg-white/3 transition">
                      <td className="px-4 py-3 font-bold text-white">{s.rank}</td>
                      <td className="px-4 py-3 text-white">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-white">
                            {s.rank}
                          </div>
                          {s.squad}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-white/60">{s.placement}</td>
                      <td className="px-4 py-3 text-right text-white/60">{s.kills}</td>
                      <td className="px-4 py-3 text-right text-white font-semibold">{s.total}</td>
                    </tr>
                  ))}
                  {standings.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-4 text-center text-white/50 text-sm">
                        No squad standings yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Screenshot proof upload */}
          <section>
            <h2 className="text-lg font-bold text-white mb-4">End-Game Proof Upload</h2>
            <div className="rounded-xl card border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Upload size={20} className="text-rose-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">Upload match screenshot</h3>
                  <p className="text-xs text-white/50">
                    Captain uploads end-game screen for organizer verification.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 btn-primary text-xs">Choose screenshot</button>
                <button className="flex-1 btn-outline text-xs">1-Tap Verify</button>
              </div>
            </div>
          </section>
        </div>
      </main>

      <CaptainRegistrationModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
    </div>
  );
}

function TournamentCard({ t }: { t: BgmiBodyProps["tournaments"][number] }) {
  return (
    <div className="rounded-xl card border border-white/10 p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400">
          BGMI
        </span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
          t.status === "open" ? "bg-emerald-500/20 text-emerald-400" : "bg-white/10 text-white/40"
        }`}>
          {t.status}
        </span>
      </div>
      <h3 className="text-sm font-bold text-white mb-1">{t.title}</h3>
      <p className="text-xs text-white/50 mb-3">{t.town}</p>
      <div className="grid grid-cols-3 gap-2 text-xs mb-3">
        <div className="bg-white/5 rounded-lg p-2">
          <span className="text-white/40 block">Entry Fee</span>
          <span className="text-white font-semibold">{formatINR(t.entry_fee)}</span>
        </div>
        <div className="bg-white/5 rounded-lg p-2">
          <span className="text-white/40 block">Max Squads</span>
          <span className="text-white font-semibold">{t.max_teams}</span>
        </div>
        <div className="bg-white/5 rounded-lg p-2">
          <span className="text-white/40 block">Prize %</span>
          <span className="text-white font-semibold">{t.prize_pct}%</span>
        </div>
      </div>
      <button className="w-full btn-primary text-xs">
        {t.status === "open" ? "Register Squad" : "View Details"}
      </button>
    </div>
  );
}
