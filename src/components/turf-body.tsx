"use client";

import { useState } from "react";
import { Phone, MessageCircle, Users, Sparkles } from "lucide-react";
import { Nav } from "@/components/nav";
import { arenaColor, formatINR } from "@/lib/mock";
import { CaptainRegistrationModal } from "@/components/captain-registration-modal";

interface TurfBodyProps {
  turfs: Array<{
    id: string;
    name: string;
    town: string;
    address: string | null;
    rate_per_hour: number;
    whatsapp_phone: string | null;
  }>;
  scrims: Array<{
    id: string;
    arena: string;
    town: string;
    post_type: string;
    message: string;
    contact_phone: string;
  }>;
  sponsors: Array<{ id: string; name: string; arena: string; banner_text: string }>;
}

export default function TurfBody({ turfs, scrims, sponsors }: TurfBodyProps) {
  const [registerOpen, setRegisterOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1">
        <div className="px-4 pt-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-6">
            <div className={`w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400`}>
              <Phone size={20} />
            </div>
            <h1 className="text-2xl font-bold text-white">Turf &amp; Football</h1>
          </div>
          <p className="text-white/60 text-sm mb-8">
            Book a turf slot via WhatsApp, post a scrim need, or join a 7-a-side cup.
          </p>

          {/* Turf directory */}
          <section className="mb-10">
            <h2 className="text-lg font-bold text-white mb-4">Turf Directory</h2>
            <div className="space-y-3">
              {turfs.map((t) => (
                <div key={t.id} className="rounded-xl card border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-white">{t.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold">
                        {t.town}
                      </span>
                    </div>
                    {t.address && <p className="text-xs text-white/50">{t.address}</p>}
                    <p className="text-xs text-white/50 mt-1">
                      {formatINR(t.rate_per_hour)}/hr
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {t.whatsapp_phone && (
                      <a
                        href={`https://wa.me/${t.whatsapp_phone.replace(/\D/g, "")}`}
                        className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/5 transition"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Phone size={14} /> Book
                      </a>
                    )}
                  </div>
                </div>
              ))}
              {turfs.length === 0 && (
                <div className="rounded-xl card border border-white/10 p-8 text-center">
                  <p className="text-white/50 text-sm">No turfs listed yet.</p>
                </div>
              )}
            </div>
          </section>

          {/* Scrim board */}
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">Need 1 Player / Scrim Board</h2>
              <button
                className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10 transition"
                onClick={() => setRegisterOpen(true)}
              >
                <Users size={14} /> Post a need
              </button>
            </div>
            <div className="space-y-3">
              {scrims.map((s) => (
                <div key={s.id} className="rounded-xl card border border-white/10 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400`}>
                      {s.arena}
                    </span>
                    <span className="text-xs text-white/50">{s.town}</span>
                    <span className="text-xs text-white/50 ml-auto">{s.post_type.replace("_", " ")}</span>
                  </div>
                  <p className="text-xs text-white/60 mb-3 line-clamp-2">{s.message}</p>
                  <a
                    href={`https://wa.me/${s.contact_phone.replace(/\D/g, "")}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/5 transition"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Phone size={14} /> WhatsApp {s.contact_phone}
                  </a>
                </div>
              ))}
              {scrims.length === 0 && (
                <div className="rounded-xl card border border-white/10 p-8 text-center">
                  <p className="text-white/50 text-sm">No turf scrim posts yet. Be the first!</p>
                </div>
              )}
            </div>
          </section>

          {/* 7-a-side cups */}
          <section>
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center text-black flex-shrink-0">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">7-A-Side Cups</h3>
                <p className="text-xs text-emerald-300 mt-1">
                  Weekly 7-a-side football cups across Kumbi, Moirang, Bishnupur &amp; Imphal.
                </p>
              </div>
              <button className="ml-auto text-emerald-400 text-xs font-semibold hover:underline">
                View cups →
              </button>
            </div>
          </section>

          {/* Sponsor banner slot */}
          <section className="mt-10">
            <h2 className="text-lg font-bold text-white mb-4">Sponsor</h2>
            <div className="rounded-xl card border border-white/10 p-6 flex items-center justify-center min-h-[120px] text-white/40 text-sm">
              Sponsor banner slot — {sponsors.length} active sponsor(s)
            </div>
          </section>
        </div>
      </main>

      <CaptainRegistrationModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
    </div>
  );
}
