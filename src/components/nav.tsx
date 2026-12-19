"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { Menu, X, Football, Gamepad2, Target, Users, Trophy, LogOut } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { AuthModal } from "@/components/auth-modal";
import { useToast } from "@/components/toast";

export function Nav() {
  const { profile, signOut, isLoading } = useAuth();
  const { success, error: showError } = useToast();
  const [open, setOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const closeDrawer = useCallback(() => setOpen(false), []);

  // Lock background scroll while the drawer is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
      closeDrawer();
      success("Signed out");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sign out failed";
      showError("Sign out failed", msg);
    }
  }, [signOut, closeDrawer, success, showError]);

  return (
    <>
      <nav className="sticky top-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-black font-bold text-sm">
                MT
              </div>
              <Link href="/" className="font-bold text-xl tracking-tight text-white">
                Manipur Turf
              </Link>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <NavLink href="/" icon={<Football size={18} />}>Home</NavLink>
              <NavLink href="/turf" icon={<Football size={18} />}>Turf</NavLink>
              <NavLink href="/mlbb" icon={<Gamepad2 size={18} />}>MLBB</NavLink>
              <NavLink href="/bgmi" icon={<Target size={18} />}>BGMI</NavLink>
              <NavLink href="/organizer" icon={<Trophy size={18} />}>Organizer</NavLink>
            </div>

            <div className="flex items-center gap-3">
              <button
                className="btn-outline hidden sm:flex"
                disabled={isLoading}
                onClick={() => setAuthOpen(true)}
              >
                {profile ? "My Profile" : "Sign In / Sign Up"}
              </button>
              <button
                className="md:hidden p-2 text-white"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile drawer backdrop */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        } bg-black/70 backdrop-blur-sm`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Mobile drawer panel */}
      <div
        className={`fixed inset-0 z-50 bg-zinc-950 w-full sm:w-[320px] right-0 top-0 h-full flex flex-col shadow-2xl border-l border-white/10 transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 shrink-0">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">Menu</h2>
          <button
            onClick={closeDrawer}
            className="text-white/60 hover:text-white shrink-0"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
          <DrawerLink href="/" icon={<Football size={18} />} onClick={closeDrawer}>
            Home
          </DrawerLink>
          <DrawerLink href="/turf" icon={<Football size={18} />} onClick={closeDrawer}>
            Turf
          </DrawerLink>
          <DrawerLink href="/mlbb" icon={<Gamepad2 size={18} />} onClick={closeDrawer}>
            MLBB
          </DrawerLink>
          <DrawerLink href="/bgmi" icon={<Target size={18} />} onClick={closeDrawer}>
            BGMI
          </DrawerLink>
          <DrawerLink href="/organizer" icon={<Trophy size={18} />} onClick={closeDrawer}>
            Organizer
          </DrawerLink>
          <div className="pt-4 border-t border-white/10 space-y-3">
            <button
              disabled={isLoading}
              onClick={() => {
                setOpen(false);
                setAuthOpen(true);
              }}
              className="w-full btn-outline text-sm"
            >
              {profile ? "My Profile" : "Sign In / Sign Up"}
            </button>
            {profile && (
              <button
                onClick={handleSignOut}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70 hover:bg-white/10 transition flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <LogOut size={14} /> Sign out
                </span>
              </button>
            )}
            <p className="mt-4 text-xs text-white/40">
              Sign in to create teams, post scrims &amp; manage tournaments.
            </p>
          </div>
        </div>
      </div>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}

function NavLink({ children, icon, href }: { children: React.ReactNode; icon: React.ReactNode; href: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-lg px-3 py-2 text-white/70 transition hover:bg-white/10 hover:text-white"
    >
      {icon}
      <span className="text-sm font-medium">{children}</span>
    </Link>
  );
}

function DrawerLink({
  children,
  icon,
  href,
  onClick,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  href: string;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-3 rounded-xl px-4 py-3 text-white/80 transition hover:bg-white/10 hover:text-white block"
    >
      {icon}
      <span className="text-sm font-medium">{children}</span>
    </Link>
  );
}
