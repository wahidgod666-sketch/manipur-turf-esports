"use client";

import { useState, useCallback } from "react";
import { Gamepad2, Shield, Users, Copy, Share2 } from "lucide-react";
import { Nav } from "@/components/nav";
import { arenaColor, arenaLabel, formatINR } from "@/lib/mock";
import { CaptainRegistrationModal } from "@/components/captain-registration-modal";
import { TournamentDetailDrawer } from "@/components/tournament-detail-drawer";
import { useToast } from "@/components/toast";

interface MlbbBodyProps {
  tournaments: Array<{
    id: string;
    title: string;
    town: string;
    entry_fee: number;
    max_teams: number;
    prize_pct: number;
    status: string;
    room_id?: string | null;
  }>;
  matches: Array<{
    id: string;
    tournament_id: string;
    round: number;
    match_number: number;
  }>;
}

export default function MlbbBody({ tournaments, matches }: MlbbBodyProps) {
  const { success, info: showInfo, error: showError } = useToast();
  const [registerOpen, setRegisterOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedTourney, setSelectedTourney] = useState<
    MlbbBodyProps["tournaments"][number] | null
  >(null);
  const mlbbMatches = matches.filter((m) =>
    tournaments.some((t) => t.id === m.tournament_id)
  );

  const copyToClipboard = useCallback(async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      success(`${label} copied`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      showError("Copy failed", msg);
    }
  }, [success, showError]);

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 pt-16 pb-24 md:pb-0">
        <div className="px-4 pt-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-6">
            <div className={`w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400`}>
              <Gamepad2 size={20} />
            </div>
            <h1 className="text-2xl font-bold text-white">MLBB Arena</h1>
          </div>
          <p className="text-white/60 text-sm mb-8">
            5v5 knockout brackets (auto-advancing) and a private Captain Room ID/Pass vault.
          </p>

          {/* Tournaments */}
          <section className="mb-10">
            <h2 className="text-lg font-bold text-white mb-4">Tournaments</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tournaments.map((t) => (
                <TournamentCard
                  key={t.id}
                  t={t}
                  onRegister={() => setRegisterOpen(true)}
                  onViewDetails={() => {
                    setSelectedTourney(t);
                    setDetailOpen(true);
                  }}
                  copyToClipboard={copyToClipboard}
                />
              ))}
              {tournaments.length === 0 && (
                <div className="col-span-2 rounded-xl card border border-white/10 p-8 text-center">
                  <p className="text-white/50 text-sm">No MLBB tournaments yet.</p>
                </div>
              )}
            </div>
          </section>

          {/* Brackets */}
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">Knockout Brackets</h2>
              <span className="text-xs text-white/50">Auto-advancing winners</span>
            </div>
            <div className="rounded-xl card border border-white/10 p-5">
              <div className="space-y-4">
                {mlbbMatches.map((m) => (
                  <div key={m.id} className="rounded-lg border border-white/5 p-3 bg-white/5">
                    <div className="mb-2">
                      <span className="text-xs font-semibold text-white/60">
                        Round {m.round} • Match {m.match_number}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex-1 text-right pr-3">
                        <span className="text-sm font-bold text-white">Team A</span>
                        <span className="text-xs text-white/40">— seed</span>
                      </div>
                      <div className="px-4 text-xs font-mono text-white/40">VS</div>
                      <div className="flex-1 pl-3">
                        <span className="text-sm font-bold text-white">Team B</span>
                        <span className="text-xs text-white/40">— seed</span>
                      </div>
                    </div>
                  </div>
                ))}
                {mlbbMatches.length === 0 && (
                  <p className="text-white/50 text-sm text-center py-4">
                    No brackets published yet.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Captain Room vault */}
          <section>
            <h2 className="text-lg font-bold text-white mb-4">Private Captain Room</h2>
            <div className="rounded-xl card border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Shield size={20} className="text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">Room ID / Password vault</h3>
                  <p className="text-xs text-white/50">
                    Captain-only. Share room credentials with your 5 players.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  className="flex-1 btn-primary text-xs"
                  onClick={() =>
                    copyToClipboard(
                      tournaments.some((t) => t.room_id)
                        ? tournaments.find((t) => t.room_id)!.room_id!
                        : "MLBB-ROOM",
                      "Room ID"
                    )
                  }
                >
                  <Copy size={14} /> Copy Room ID
                </button>
                <button
                  className="flex-1 btn-outline text-xs"
                  onClick={() => {
                    const text = `Join my MLBB captain room. Room ID: ${
                      tournaments.find((t) => t.room_id)?.room_id ?? "MLBB-ROOM"
                    }`;
                    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
                    window.open(url, "_blank");
                    showInfo("Opening WhatsApp…");
                  }}
                >
                  <Share2 size={14} /> Share via WhatsApp
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      <TournamentDetailDrawer
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        tournament={selectedTourney ?? undefined}
        onRegister={() => {
          setDetailOpen(false);
          setRegisterOpen(true);
        }}
      />
      <CaptainRegistrationModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
    </div>
  );
}

function TournamentCard({
  t,
  onRegister,
  onViewDetails,
  copyToClipboard,
}: {
  t: MlbbBodyProps["tournaments"][number];
  onRegister: () => void;
  onViewDetails: () => void;
  copyToClipboard: (text: string, label: string) => void;
}) {
  const isOpen = t.status === "open";
  const roomId = t.room_id ?? t.id;

  return (
    <div className="rounded-xl card border border-white/10 p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400">
          MLBB
        </span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
          isOpen ? "bg-emerald-500/20 text-emerald-400" : "bg-white/10 text-white/40"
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
          <span className="text-white/40 block">Max Teams</span>
          <span className="text-white font-semibold">{t.max_teams}</span>
        </div>
        <div className="bg-white/5 rounded-lg p-2">
          <span className="text-white/40 block">Prize %</span>
          <span className="text-white font-semibold">{t.prize_pct}%</span>
        </div>
      </div>
      <button
        className="w-full btn-primary text-xs"
        onClick={isOpen ? onRegister : onViewDetails}
      >
        {isOpen ? "Register Team" : "View Details"}
      </button>
      <div className="mt-4 flex gap-2">
        <button
          className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70 hover:bg-white/10 transition"
          onClick={() => copyToClipboard(roomId, "Room ID")}
        >
          <Copy size={14} /> Copy ID
        </button>
        <button
          className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70 hover:bg-white/10 transition"
          onClick={() => {
            const text = `MLBB Captain Room — ${t.title} (${t.town})\nRoom ID: ${roomId}`;
            window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
          }}
        >
          <Share2 size={14} /> WhatsApp
        </button>
      </div>
    </div>
  );
}

