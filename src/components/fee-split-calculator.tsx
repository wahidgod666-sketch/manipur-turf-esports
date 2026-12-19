"use client";

import { useState } from "react";
import { Percent, DollarSign, ShieldCheck } from "lucide-react";
import { formatINR, feeSplit } from "@/lib/mock";

export function FeeSplitCalculator({
  tournament,
}: {
  tournament: {
    title: string;
    entry_fee: number;
    max_teams: number;
    prize_pct: number;
    organizer_pct: number;
    platform_pct: number;
    sponsor_bonus: number;
  };
}) {
  const [pp, setPp] = useState(tournament.prize_pct);
  const [org, setOrg] = useState(tournament.organizer_pct);
  const [plat, setPlat] = useState(tournament.platform_pct);
  const { entry_fee, max_teams, sponsor_bonus } = tournament;

  const total = pp + org + plat;
  const balanced = total === 100;
  const split = feeSplit(entry_fee, max_teams, { pp, org, plat }, sponsor_bonus);

  return (
    <div className="rounded-2xl card border border-white/10 p-5 sm:p-7">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-bold text-white">Transparent Fee Split</h3>
          <p className="text-xs text-white/50">
            Entry {formatINR(entry_fee)} × {max_teams} teams + sponsor bonus {formatINR(sponsor_bonus)}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span className={`font-medium ${balanced ? "text-emerald-400" : "text-rose-400"}`}>
            {balanced ? "Split totals 100%" : `Split totals ${total}%`}
          </span>
        </div>
      </div>

      {!balanced && (
        <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs">
          Adjust the percentages below so they total exactly 100% before publishing.
        </div>
      )}

      <div className="space-y-4">
        {[
          { key: "pp", label: "Prize Pool %", value: pp, color: "#10b981", amount: split.prizePool, onChange: setPp },
          { key: "org", label: "Organizer %", value: org, color: "#f59e0b", amount: split.organizer, onChange: setOrg },
          { key: "plat", label: "Platform %", value: plat, color: "#f43f5e", amount: split.platform, onChange: setPlat },
        ].map((s) => (
          <div key={s.key} className="group">
            <div className="flex justify-between mb-1">
              <label className="text-xs font-medium text-white/70">{s.label}</label>
              <span className="text-xs font-mono text-white">{s.value}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={s.value}
              onChange={(e) => s.onChange(Number(e.target.value))}
              className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-400"
            />
            <div className="flex justify-between text-xs mt-1">
              <span className="text-white/50">Goes to {s.label.toLowerCase()}</span>
              <span className="text-white font-semibold">{formatINR(s.amount)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl bg-white/5 border border-white/10 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <DollarSign size={16} className="text-white/40" />
            <span className="text-xs font-medium text-white/60 uppercase">Gross pool</span>
          </div>
          <span className="text-xs font-mono text-white">{formatINR(split.gross)}</span>
        </div>
        <div className="grid gap-2">
          {[
            ["Prize Pool", split.prizePool, "#10b981"],
            ["Organizer", split.organizer, "#f59e0b"],
            ["Platform", split.platform, "#f43f5e"],
          ].map(([label, amount, color]) => (
            <div key={label} className="flex justify-between text-sm">
              <span className="text-white/60">{label}</span>
              <span className="font-mono text-white">{formatINR(amount)}</span>
            </div>
          ))}
          <div className="border-t border-white/10 pt-2 flex justify-between text-sm font-semibold text-white">
            <span>Total entry</span>
            <span>{formatINR(split.gross)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
