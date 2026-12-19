import Link from "next/link";
import { useState } from "react";
import { Menu, X, Football, Gamepad2, Target, Users, Trophy, ShieldAlert } from "lucide-react";

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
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
            <NavLink href="/" icon={<Football size={18} />}>
              Home
            </NavLink>
            <NavLink href="/turf" icon={<Football size={18} />}>
              Turf
            </NavLink>
            <NavLink href="/mlbb" icon={<Gamepad2 size={18} />}>
              MLBB
            </NavLink>
            <NavLink href="/bgmi" icon={<Target size={18} />}>
              BGMI
            </NavLink>
            <NavLink href="/organizer" icon={<Trophy size={18} />}>
              Organizer
            </NavLink>
          </div>

          <div className="flex items-center gap-3">
            <button className="btn-outline hidden sm:flex" onClick={() => setOpen(true)}>
              Captain Registration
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

      {/* Mobile menu */}
      {open && (
        <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-lg">
          <div className="absolute top-0 right-0 p-4">
            <button
              className="text-white"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              <X size={22} />
            </button>
          </div>
          <div className="px-6 pt-20 space-y-6">
            <MobileLink href="/" icon={<Football size={18} />}>Home</MobileLink>
            <MobileLink href="/turf" icon={<Football size={18} />}>Turf</MobileLink>
            <MobileLink href="/mlbb" icon={<Gamepad2 size={18} />}>MLBB</MobileLink>
            <MobileLink href="/bgmi" icon={<Target size={18} />}>BGMI</MobileLink>
            <MobileLink href="/organizer" icon={<Trophy size={18} />}>Organizer</MobileLink>
            <div className="pt-6">
              <button
                className="w-full btn-primary"
                onClick={() => setOpen(false)}
              >
                Captain Registration
              </button>
              <p className="mt-3 text-xs text-white/40">
                Captain-only registration — create your team once, play in any arena.
              </p>
            </div>
          </div>
        </div>
      )}
    </nav>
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

function MobileLink({ children, icon, href }: { children: React.ReactNode; icon: React.ReactNode; href: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/80 transition hover:bg-white/10 hover:text-white"
    >
      {icon}
      <span className="text-sm font-medium">{children}</span>
    </Link>
  );
}
