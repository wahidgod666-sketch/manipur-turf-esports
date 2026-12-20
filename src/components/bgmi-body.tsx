"use client";

import { useState, useCallback } from "react";
import { Target, Users, Upload, Copy, Share2 } from "lucide-react";
import { Nav } from "@/components/nav";
import { arenaColor, formatINR } from "@/lib/mock";
import { CaptainRegistrationModal } from "@/components/captain-registration-modal";
import { TournamentDetailDrawer } from "@/components/tournament-detail-drawer";
import { useToast } from "@/components/toast";
import { uploadToStorage } from "@/lib/storage";

interface BgmiBodyProps {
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
  teams: Array<{
    id: string;
    tournament_id: string;
    name: string;
    bgmi_points: number;
    bgmi_finishes: number;
  }>;
}

export default function BgmiBody({ tournaments, teams }: BgmiBodyProps) {
  const { success, info: showInfo, error: showError } = useToast();
  const [registerOpen, setRegisterOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedTourney, setSelectedTourney] = useState<
    BgmiBodyProps["tournaments"][number] | null
  >(null);
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [verifying, setVerifying] = useState(false);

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

  const copyToClipboard = useCallback(async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      success(`${label} copied`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      showError("Copy failed", msg);
    }
  }, [success, showError]);

  const handleVerify = useCallback(async () => {
    if (!screenshot) {
      showInfo("Choose a screenshot first");
      return;
    }
    setVerifying(true);
    showInfo("Uploading proof…");

    try {
      const upload = await uploadToStorage({
        bucket: "match-proofs",
        file: screenshot,
      });

      if (upload.error) {
        // Optional upload must never block the flow
        console.warn("[turf-app] match-proofs upload failed:", upload.error);
        showError("Upload failed", upload.error);
        return;
      }

      if (!upload.url) {
        showError("Upload failed", "No URL returned from storage");
        return;
      }

      success("Proof uploaded", `Screenshot ready for organizer verification (${upload.url})`);
      setScreenshot(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      showError("Upload failed", msg);
    } finally {
      setVerifying(false);
    }
  }, [screenshot, success, showInfo, showError]);

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 pt-16 pb-24 md:pb-0">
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
                <TournamentCard
                  key={t.id}
                  t={t}
                  onRegister={() => setRegisterOpen(true)}
                  onViewDetails={() => {
                    setSelectedTourney(t);
                    setDetailOpen(true);
                  }}
                />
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
                <div className="relative flex-1">
                  <button
                    type="button"
                    disabled={verifying}
                    className={`w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-left text-white/70 hover:bg-white/10 transition ${
                      verifying ? "opacity-60 pointer-events-none" : ""
                    }`}
                    onClick={() =>
                      (document.getElementById("bgmi-screenshot") as HTMLInputElement).click()
                    }
                  >
                    {screenshot
                      ? `Screenshot: ${screenshot.name}`
                      : "Choose screenshot"}
                  </button>
                  <input
                    id="bgmi-screenshot"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setScreenshot(e.target.files?.[0] ?? null)}
                  />
                </div>
                <button
                  className="flex-1 btn-primary text-xs disabled:opacity-60 disabled:pointer-events-none"
                  disabled={verifying || !screenshot}
                  onClick={handleVerify}
                >
                  {verifying ? "Verifying…" : "1-Tap Verify"}
                </button>
              </div>
            </div>
          </section>

          {/* Room vault */}
          <section className="mt-10">
            <h2 className="text-lg font-bold text-white mb-4">Captain Room</h2>
            <div className="rounded-xl card border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Users size={20} className="text-rose-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">Room ID / Password vault</h3>
                  <p className="text-xs text-white/50">
                    Captain-only. Share room credentials with your squad.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  className="flex-1 btn-primary text-xs"
                  onClick={() => {
                    const roomId =
                      tournaments.find((t) => t.room_id)?.room_id ?? tournaments[0]?.id ?? "BGMI-ROOM";
                    copyToClipboard(roomId, "Room ID");
                  }}
                >
                  <Copy size={14} /> Copy Room ID
                </button>
                <button
                  className="flex-1 btn-outline text-xs"
                  onClick={() => {
                    const roomId =
                      tournaments.find((t) => t.room_id)?.room_id ?? tournaments[0]?.id ?? "BGMI-ROOM";
                    const text = `BGMI Captain Room — Room ID: ${roomId}`;
                    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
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
}: {
  t: BgmiBodyProps["tournaments"][number];
  onRegister: () => void;
  onViewDetails: () => void;
}) {
  const isOpen = t.status === "open";

  return (
    <div className="rounded-xl card border border-white/10 p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400">
          BGMI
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
          <span className="text-white/40 block">Max Squads</span>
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
        {isOpen ? "Register Squad" : "View Details"}
      </button>
    </div>
  );
}
