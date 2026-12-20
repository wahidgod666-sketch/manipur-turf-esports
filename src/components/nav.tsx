"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useCallback, useEffect, useRef } from "react";
import {
  House,
  Football,
  Gamepad2,
  Target,
  Trophy,
  User,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { AuthModal } from "@/components/auth-modal";
import { useToast } from "@/components/toast";
import { TOWNS } from "@/lib/mock";

const TABS = [
  { key: "home", label: "Home", icon: House, route: "/", color: "text-white" },
  { key: "turf", label: "Turf", icon: Football, route: "/turf", color: "text-emerald-400" },
  { key: "mlbb", label: "MLBB", icon: Gamepad2, route: "/mlbb", color: "text-amber-400" },
  { key: "bgmi", label: "BGMI", icon: Target, route: "/bgmi", color: "text-rose-400" },
  { key: "organizer", label: "Organizer", icon: Trophy, route: "/organizer", color: "text-violet-400" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function Nav() {
  const { profile, signOut, isLoading } = useAuth();
  const { success, info: showInfo, error: showError } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [authOpen, setAuthOpen] = useState(false);
  const [town, setTown] = useState<typeof TOWNS[number]>("All");

  // Dropdown menu state (town selector / profile menu)
  const [menu, setMenu] = useState<{ kind: "town" | "profile"; x: number; y: number } | null>(null);
  const anchorRef = useRef<HTMLButtonElement>(null);

  // Close open menus on navigation
  useEffect(() => {
    setMenu(null);
  }, [pathname]);

  const openMenu = useCallback(
    (kind: "town" | "profile", e: React.MouseEvent) => {
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setMenu({ kind, x: r.left, y: r.bottom });
    },
    []
  );
  const closeMenu = useCallback(() => setMenu(null), []);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
      closeMenu();
      success("Signed out");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sign out failed";
      showError("Sign out failed", msg);
    }
  }, [signOut, closeMenu, success, showError]);

  const handleTownSelect = useCallback(
    (t: typeof TOWNS[number]) => {
      setTown(t);
      closeMenu();
      if (pathname === "/") {
        router.replace(`/?town=${encodeURIComponent(t)}`);
      } else {
        showInfo("Town filter applies on the Home page");
      }
    },
    [pathname, router, showInfo, closeMenu]
  );

  const handleTabClick = useCallback(
    (tab: (typeof TABS)[number]) => {
      if (tab.key === "organizer" && !profile) {
        setAuthOpen(true);
        return;
      }
      closeMenu();
      router.replace(tab.route);
    },
    [profile, closeMenu, router]
  );

  const isTabActive = (tab: (typeof TABS)[number]) => pathname === tab.route;

  return (
    <>
      {/* ================= Top header (mobile + desktop) ================= */}
      <nav className="sticky top-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-black font-bold text-sm">
                MT
              </div>
              <Link
                href="/"
                className="hidden sm:flex font-bold text-xl tracking-tight text-white"
              >
                Manipur Turf
              </Link>
            </div>

            {/* Desktop navigation links */}
            <div className="hidden md:flex items-center gap-2">
              {TABS.map((tab) => {
                const active = isTabActive(tab);
                const TabIcon = tab.icon;
                return (
                  <Link
                    key={tab.key}
                    href={tab.route}
                    onClick={closeMenu}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                      active
                        ? "bg-white text-black"
                        : "text-white/60 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <TabIcon size={16} />
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Right: town selector + profile */}
            <div className="flex items-center gap-3">
              <button
                ref={anchorRef}
                onClick={(e) => openMenu("town", e)}
                disabled={isLoading}
                aria-haspopup="true"
                aria-expanded={menu?.kind === "town"}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition ${
                  menu?.kind === "town"
                    ? "bg-white text-black border-white"
                    : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10"
                }`}
              >
                {town} <ChevronDown size={14} className="ml-1" />
              </button>
              <button
                onClick={(e) => {
                  if (!profile) {
                    setAuthOpen(true);
                  } else {
                    openMenu("profile", e);
                  }
                }}
                disabled={isLoading}
                aria-label={profile ? "Profile menu" : "Sign in"}
                className="p-2 text-white hover:text-white/80 transition"
              >
                <User size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ================= Bottom tab bar (mobile only) ================= */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50">
        <div className="border-t border-white/10 bg-bg/95 backdrop-blur-md px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex justify-around">
            {TABS.map((tab) => {
              const active = isTabActive(tab);
              const TabIcon = tab.icon;
              const restricted = tab.key === "organizer" && !profile;
              return (
                <button
                  key={tab.key}
                  onClick={() => handleTabClick(tab)}
                  aria-pressed={active}
                  className="flex flex-col items-center gap-1 px-2 py-2 rounded-xl transition"
                >
                  <TabIcon
                    size={20}
                    className={`transition ${
                      restricted || active
                        ? tab.color
                        : "text-white/50 hover:text-white"
                    }`}
                  />
                  <span
                    className={`text-[10px] font-bold tracking-tight transition uppercase ${
                      active
                        ? "text-white"
                        : "text-white/50 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* ================= Dropdown menus ================= */}
      {menu && (
        <>
          <div
            className="fixed inset-0 z-[80]"
            onClick={closeMenu}
            aria-hidden="true"
          />
          <div
            className="fixed z-[90]"
            style={{ left: menu.x, top: menu.y }}
          >
            <div className="w-48 bg-card border border-white/10 rounded-xl p-2 shadow-2xl ring-1 ring-white/5">
              {menu.kind === "town" && (
                <div className="space-y-1">
                  <p className="px-3 py-2 text-[10px] font-bold text-white/40 uppercase">Town</p>
                  {TOWNS.map((t) => (
                    <button
                      key={t}
                      onClick={() => handleTownSelect(t)}
                      className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium transition ${
                        town === t
                          ? "bg-white text-black"
                          : "text-white/60 hover:bg-white/5"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
              {menu.kind === "profile" && (
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      closeMenu();
                      showInfo("Profile settings — coming soon");
                    }}
                    className="w-full text-left rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/5 transition"
                  >
                    My Profile
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="w-full text-left rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/5 transition"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}