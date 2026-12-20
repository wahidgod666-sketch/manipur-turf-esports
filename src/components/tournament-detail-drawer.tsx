"use client";

import { useCallback } from "react";
import { X, Users, Trophy, Clock, MapPin, ChevronRight } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/components/toast";
import { feeSplit, formatINR } from "@/lib/mock";

interface TournamentDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  tournament?: Partial<{
    id: string;
    title: string;
    arena: string;
    town: string;
    entry_fee: number;
    max_teams: number;
    prize_pct: number;
    organizer_pct: number;
    platform_pct: number;
    sponsor_name: string | null;
    sponsor_bonus: number;
    status: string;
    start_date: string | null;
    room_id: string | null;
    room_pass: string | null;
    upi_id: string | null;
  }>;
  onRegister: () => void;
}

const ARENA_RULES: Record<string, string> = {
  turf:
    "7-a-side football on partner turfs. 50-minute matches with rolling subs. Captain registers the squad and pays the entry fee via UPI. Referee decisions are final.",
  mlbb:
    "5v5 Mobile Legends knockout in Classic Draft mode. Best-of-3 in knockout rounds, winners auto-advance. Captain books a private room and shares the Room ID/Pass with all 5 players.",
  bgmi:
    "4-player squad battlegrounds. Placement points plus finish (kill) points decide the squad total. Captain uploads the end-game screenshot after each match for organizer verification.",
};

const ARENA_FORMAT: Record<string, string> = {
  turf: "7-a-side · 50 min · Rolling subs · Referee calls final",
  mlbb: "5v5 Classic Draft · Bo3 knockout brackets · Auto-advancing winners",
  bgmi: "4-player squad · TDM / Domination · Placement + finishes · Screenshot proof required",
};

export function TournamentDetailDrawer({
  open,
  onClose,
  tournament,
  onRegister,
}: TournamentDetailDrawerProps) {
  const { profile, isLoading } = useAuth();
  const { success, error: showError } = useToast();

  const tr = tournament ?? {};
  const t = {
    title: tr.title ?? "",
    arena: tr.arena ?? "turf",
    town: tr.town ?? "Kumbi",
    entry_fee: tr.entry_fee ?? 0,
    max_teams: tr.max_teams ?? 0,
    prize_pct: tr.prize_pct ?? 0,
    organizer_pct: tr.organizer_pct ?? 0,
    platform_pct: tr.platform_pct ?? 0,
    sponsor_name: tr.sponsor_name ?? null,
    sponsor_bonus: tr.sponsor_bonus ?? 0,
    status: tr.status ?? "open",
    start_date: tr.start_date ?? null,
    room_id: tr.room_id ?? null,
    room_pass: tr.room_pass ?? null,
    upi_id: tr.upi_id ?? null,
  };

  const split = feeSplit(t.entry_fee, t.max_teams, { pp: t.prize_pct, org: t.organizer_pct, plat: t.platform_pct }, t.sponsor_bonus);

  const startDate = t.start_date
    ? new Date(t.start_date as string).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "TBD";

  const handleRegister = useCallback(() => {
    if (!profile) {
      success("Sign in to register", "Create an account or sign in to register a team.");
      return;
    }
    onRegister();
  }, [profile, onRegister, success]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tourney-detail-title"
    >
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />
      {/* Bottom sheet panel */}
      <div
        className={`relative w-full max-w-md mx-auto mb-4 md:mb-0 bg-card border border-white/10 rounded-t-2xl shadow-2xl p-6 overflow-y-auto max-h-[85vh] transition-transform duration-300 ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 id="tourney-detail-title" className="text-xl font-bold text-white">
            {t.title}
          </h2>
          <button onClick={onClose} className="text-white/50 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="flex items-center justify-between mb-3">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold border transition ${
            t.arena === "turf"
              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
              : t.arena === "mlbb"
              ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
              : "bg-rose-500/20 text-rose-400 border-rose-500/40"
          }`}>
            {t.arena}
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold border ${
            t.status === "open"
              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
              : t.status === "live"
              ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
              : "bg-white/10 text-white/40 border-white/10"
          }`}>
            {t.status}
          </span>
        </div>

        <div className="flex items-center gap-2 mb-6">
          <MapPin size={16} className="text-white/50" />
          <span className="text-sm text-white">{t.town}</span>
          <span className="w-px h-3 bg-white/20" />
          <span className="text-sm text-white/60">{startDate}</span>
        </div>

        {/* Rules */}
        <div className="mb-6">
          <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Rules</h3>
          <p className="text-sm text-white/70 leading-relaxed">
            {ARENA_RULES[t.arena] || ARENA_RULES.turf}
          </p>
        </div>

        {/* Prize pool */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider">Prize Pool</h3>
            <span className="text-xs font-bold text-white">{formatINR(split.prizePool)}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs text-white/60">
            <div>
              <div className="text-white/40">Prize {t.prize_pct}%</div>
              <div className="text-white">{formatINR(split.prizePool)}</div>
            </div>
            <div>
              <div className="text-white/40">Organizer {t.organizer_pct}%</div>
              <div className="text-white">{formatINR(split.organizer)}</div>
            </div>
            <div>
              <div className="text-white/40">Platform {t.platform_pct}%</div>
              <div className="text-white">{formatINR(split.platform)}</div>
            </div>
          </div>
          {t.sponsor_bonus && t.sponsor_name && (
            <p className="mt-2 text-xs text-white/50">
              Includes sponsor bonus from {t.sponsor_name} ({formatINR(t.sponsor_bonus)}).
            </p>
          )}
        </div>

        {/* Format */}
        <div className="mb-6">
          <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Format</h3>
          <p className="text-sm text-white/70">{ARENA_FORMAT[t.arena] || ARENA_FORMAT.turf}</p>
        </div>

        {/* Room credentials */}
        {t.room_id && (
          <div className="mb-6 rounded-xl border border-white/10 bg-white/5 p-4">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2">
              Captain Room
            </h3>
            <div className="flex items-center gap-2 text-sm font-mono text-white">
              <span>Room ID: {t.room_id}</span>
              {t.room_pass && (
                <>
                  <span className="text-white/40">|</span>
                  <span>Pass: {t.room_pass}</span>
                </>
              )}
            </div>
            <p className="mt-2 text-xs text-white/50">
              Shared with the captain only — distribute to your squad before match day.
            </p>
          </div>
        )}

        {/* Sticky CTA bar */}
        <div className="absolute bottom-0 left-0 right-0 p-4 pt-3 bg-gradient-to-t from-bg via-bg/80 to-transparent border-t border-white/10">
          <button
            onClick={handleRegister}
            disabled={isLoading}
            className="w-full btn-primary disabled:opacity-60 disabled:pointer-events-none"
          >
            {isLoading ? "Registering…" : "Register Team →"}
          </button>
          <p className="text-xs text-white/40 text-center mt-3">
            Entry fee {formatINR(t.entry_fee)} per team · UPI payment at signup
          </p>
        </div>
      </div>
    </div>
  );
}
