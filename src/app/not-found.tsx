import Link from "next/link";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <nav className="sticky top-0 z-50 w-full glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="font-bold text-xl tracking-tight text-white">
              Manipur Turf
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-card border border-white/10 flex items-center justify-center mx-auto mb-4">
            <Home size={32} className="text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
            Page not found
          </h1>
          <p className="text-white/60 text-sm sm:text-base mb-8">
            The arena you're looking for doesn't exist. Head back to the Home Hub.
          </p>
          <Link href="/" className="btn-primary">
            Go to Home Hub
          </Link>
        </div>
      </main>
    </div>
  );
}
