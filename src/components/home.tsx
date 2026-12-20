"use client";

import { useState, useCallback } from "react";
import { Filter, Football, Gamepad2, Target, Users, Clock } from "lucide-react";
import { Nav } from "@/components/nav";
import { TournamentDetailDrawer } from "@/components/tournament-detail-drawer";
import { CaptainRegistrationModal } from "@/components/captain-registration-modal";
import { AuthModal } from "@/components/auth-modal";
import { useAuth } from "@/components/auth-provider";
import {
  formatINR,
  arenaColor,
  arenaLabel,
  type Arena,
  type Tournament,
  type Team,
} from "@/lib/mock";

interface HomeProps {
  tournaments: Tournament[];
  teams: Team[];
  town?: string;
}

const SPORT_FILTERS: Array<{ key: Arena | "all"; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = [
  { key: "all", label: "All", icon: Filter },
  { key: "turf", label: "Football", icon: Football },
  { key: "mlbb", label: "MLBB", icon: Gamepad2 },
  { key: "bgmi", label: "BGMI", icon: Target },
];

const baseCard =
  "flex flex-col rounded-xl card border p-4 hover:border-white/20 transition";
const baseChip =
  "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium border transition";
const selectedChip = "bg-white text-black border-white";
const unselectedChip = "bg-white/5 text-white/60 border-white/10 hover:bg-white/10";

export default function Home({ tournaments, teams, town }: HomeProps) {
  const { profile } = useAuth();
  const [selectedSport, setSelectedSport] = useState<Arena | "all">("all");
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const townFilter = town ?? "All";

  // Registered team counts per tournament (for "X/Y teams" progress)
  const registeredByTournament = teams.reduce<Record<string, number>>((acc, t) => {
    acc[t.tournament_id] = (acc[t.tournament_id] ?? 0) + 1;
    return acc;
  }, {});

  const townFiltered = tournaments.filter(
    (t) => townFilter === "All" || t.town === townFilter
  );

  const arenaCounts = SPORT_FILTERS.filter((f) => f.key !== "all").reduce<Record<string, number>>(
    (acc, f) => {
      acc[f.key] = townFiltered.filter((t) => t.arena === f.key).length;
      return acc;
    },
    {} as Record<string, number>
  );

  const filtered = townFiltered.filter(
    (t) => selectedSport === "all" || t.arena === selectedSport
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 pt-16 pb-24 md:pb-0">
        <section className="px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          {/* Hero */}
          <div className="rounded-2xl card border p-6 sm:p-8 mb-8">
            <div className="max-w-2xl">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
                Hyperlocal Sports &amp; Esports in Manipur
              </h1>
              <p className="text-white/60 text-sm sm:text-base mb-6">
                Kumbi • Moirang • Bishnupur • Imphal. Turfs, MLBB &amp; BGMI tournaments — sign in to create teams
                and register.
              </p>
              <div className="flex flex-wrap gap-3">
                {profile ? (
                  <button
                    onClick={() => setRegisterOpen(true)}
                    className="btn-primary disabled:opacity-60"
                  >
                    Create a Team
                  </button>
                ) : (
                  <button
                    onClick={() => setAuthOpen(true)}
                    className="btn-primary disabled:opacity-60"
                  >
                    Sign In / Sign Up
                  </button>
                )}
                <a href="/organizer" className="btn-outline">
                  Organizer Hub
                </a>
              </div>
            </div>
          </div>

          {/* Sport filter chips */}
          <div className="mb-6">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {SPORT_FILTERS.map((f) => {
                const active = selectedSport === f.key;
                const count = f.key === "all" ? townFiltered.length : (arenaCounts[f.key] ?? 0);
                const chipClass =
                  baseChip +
                  " " +
                  (active ? selectedChip : unselectedChip);
                const iconClass = active
                  ? "text-black"
                  : f.key === "all"
                  ? "text-white/40"
                  : f.key === "turf"
                  ? "text-emerald-400"
                  : f.key === "mlbb"
                  ? "text-amber-400"
                  : "text-rose-400";
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setSelectedSport(f.key)}
                    className={chipClass}
                  >
                    <f.icon size={20} className={iconClass} />
                    <span className={active ? "font-bold text-black" : "font-bold text-white"}>
                      {f.label}
                    </span>
                    <span className="text-white/40">{count}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-white/40">
              Filter by sport. Tap a tournament to see its rules, prize pool and format.
            </p>
          </div>

          {/* Live & upcoming cards */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-6">Live &amp; Upcoming</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((t) => (
                <LiveCard
                  key={t.id}
                  t={t}
                  registered={registeredByTournament[t.id] ?? 0}
                  onViewDetails={() => {
                    setSelectedTournament(t);
                    setDetailOpen(true);
                  }}
                />
              ))}
              {filtered.length === 0 && (
                <div className="col-span-3 rounded-xl card border border-white/10 p-12 text-center">
                  <Users size={32} className="mx-auto mb-3 text-white/20" />
                  <p className="text-white/50 text-sm">No tournaments match your filters.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        <TournamentDetailDrawer
          open={detailOpen}
          onClose={() => setDetailOpen(false)}
          tournament={selectedTournament!}
          onRegister={() => {
            setDetailOpen(false);
            setRegisterOpen(true);
          }}
        />

        <CaptainRegistrationModal
          open={registerOpen}
          onClose={() => setRegisterOpen(false)}
        />

        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </main>
    </div>
  );
}

function LiveCard({
  t,
  registered,
  onViewDetails,
}: {
  t: Tournament;
  registered: number;
  onViewDetails: () => void;
}) {
  const isOpen = t.status === "open";
  const pct = t.max_teams ? Math.round((registered / t.max_teams) * 100) : 0;
  const color = arenaColor(t.arena);

  return (
    <div className={`${baseCard} border-[${color}]/20`}>
      <div className="flex items-center justify-between mb-3">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold border-[${color}] text-[${color}] bg-[${color}]/20`}>
          {arenaLabel(t.arena)}
        </span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold border ${
          isOpen ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40" : "bg-white/10 text-white/40 border-white/10"
        }`}>
          {t.status}
        </span>
      </div>
      <h3 className="text-sm font-bold text-white mb-1 line-clamp-1">{t.title}</h3>
      <div className="flex items-center gap-2 mb-3">
        <Clock size={14} className="text-white/40" />
        <span className="text-xs text-white/50">{t.town}</span>
        <span className="w-px h-3 bg-white/20" />
        <span className="text-xs text-white/50">{formatINR(t.entry_fee)} entry</span>
      </div>
      <div className="space-y-1.5 mb-4">
        <div className="flex justify-between text-[10px] font-bold text-white/60">
          <span>Teams registered</span>
          <span>{registered} / {t.max_teams}</span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
          <div
            className={`bg-white h-1.5 rounded-full transition-all duration-300`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <button onClick={onViewDetails} className="w-full btn-outline text-xs">
        View Details
      </button>
    </div>
  );
}
