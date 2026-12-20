"use client";

import { useCallback } from "react";
import { X, Image, Download, ExternalLink } from "lucide-react";

interface PaymentProofLightboxProps {
  open: boolean;
  onClose: () => void;
  url: string | null;
  title?: string;
}

export function PaymentProofLightbox({
  open,
  onClose,
  url,
  title = "Payment proof",
}: PaymentProofLightboxProps) {
  const handleOpenExternal = useCallback(() => {
    if (url) window.open(url, "_blank");
  }, [url]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="proof-lightbox-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-[90vw] max-h-[85vh] p-4 sm:p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 id="proof-lightbox-title" className="text-sm font-bold text-white">
            {title}
          </h2>
          <button onClick={onClose} className="text-white/50 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col items-center gap-3 h-full">
          {url ? (
            <>
              <button
                onClick={handleOpenExternal}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10 transition flex items-center gap-1.5"
              >
                <ExternalLink size={16} /> Open image
              </button>
              <div className="relative flex-1 items-center justify-center bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                <Image className="text-white/20 w-16 h-16" />
                <img
                  src={url}
                  alt="Payment proof screenshot"
                  className="max-w-full max-h-[60vh] object-contain"
                  loading="lazy"
                />
              </div>
              <p className="text-xs text-white/50 text-center">
                Tap the image to open it full size in a new tab.
              </p>
            </>
          ) : (
            <>
              <Image className="w-16 h-16 text-white/20" />
              <p className="text-sm text-white/50 text-center">
                No payment screenshot available for this team.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
