"use client";

import { useState } from "react";
import { ChevronRight, Trophy } from "lucide-react";
import { Nav } from "@/components/nav";
import {
  TOWNS,
  ARENA_COLOR,
  ARENA_LABEL,
  arenaColor,
  arenaLabel,
  formatINR,
} from "@/lib/mock";
import { useAuth } from "@/components/auth-provider";
import { AuthModal } from "@/components/auth-modal";

interface HomeProps {
  tournaments: Array<{ arena: string; title: string }>;
}

const ARENAS = [
  { key: "turf" as const, desc: "7-a-side cups, turf slot directory, scrim board", route: "/turf" },
  { key: "mlbb" as const, desc: "5v5 knockout brackets, captain room vault", route: "/mlbb" },
  { key: "bgmi" as const, desc: "Squad points table, screenshot proof upload", route: "/bgmi" },
];

export default function Home({ tournaments }: HomeProps) {
  const { profile, isLoading } = useAuth();
  const [town, setTown] = useState<typeof TOWNS[number]>("All");
  const [authOpen, setAuthOpen] = useState(false);

  const arenaStats = ARENAS.map((a) => ({
    ...a,
    count: tournaments.filter((t) => t.arena === a.key).length,
  }));

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1">
        {/* Hero */}
        <div className="px-4 pt-6 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-card border border-white/10 p-6 sm:p-8 mb-8">
            <div className="max-w-2xl">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
                Hyperlocal Sports &amp; Esports in Manipur
              </h1>
              <p className="text-white/60 text-sm sm:text-base mb-6">
                Kumbi • Moirang • Bishnupur • Imphal. Sign in to create teams,
                register for tournaments, and post scrims.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  className="btn-primary"
                  disabled={isLoading}
                  onClick={() => setAuthOpen(true)}
                >
                  {profile ? "My Profile" : "Sign In / Sign Up"}
                </button>
                <a href="/organizer" className="btn-outline">
                  Organizer Hub
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Town filter chips */}
        <div className="px-4 sm:px-6 lg:px-8 mb-6">
          <div className="flex flex-wrap gap-2">
            {TOWNS.map((t) => (
              <button
                key={t}
                onClick={() => setTown(t)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium border transition ${
                  town === t
                    ? "bg-white text-black border-white"
                    : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-white/40">
            Filter arenas by town. Switch to see local turfs, tournaments &amp; scrims.
          </p>
        </div>

        {/* Arena cards */}
        <div className="px-4 sm:px-6 lg:px-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Arenas</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {arenaStats.map((a) => (
              <LinkCard
                key={a.key}
                a={a}
                Icon={Trophy}
                color={arenaColor(a.key)}
                label={arenaLabel(a.key)}
              />
            ))}
          </div>
        </div>
      </main>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}

interface LinkCardProps {
  a: typeof ARENAS[number];
  Icon?: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  label: string;
}

function LinkCard({ a, Icon: IconComponent = Trophy, color, label }: LinkCardProps) {
  return (
    <a
      href={a.route}
      className="group rounded-2xl card hover:border-white/20 transition border"
    >
      <div className="flex items-start gap-3 mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-black font-bold ${color}`}>
          {IconComponent ? <IconComponent size={20} /> : <Trophy size={20} />}
        </div>
        <span className="text-xs uppercase tracking-wider text-white/50">
          {label} • All towns
        </span>
      </div>
      <h3 className="text-lg font-bold text-white mb-1">{label}</h3>
      <p className="text-xs text-white/50 mb-4 line-clamp-2">{a.desc}</p>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-white">{label}</span>
        <ChevronRight size={14} className="text-white/40" />
      </div>
    </a>
  );
}
