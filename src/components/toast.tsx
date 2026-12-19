"use client";

import React from "react";
import { useCallback, useState, useMemo } from "react";
import { X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

type ToastType = "success" | "error" | "info" | "loading";

interface Toast {
  id: string;
  title: string;
  message?: string;
  type: ToastType;
  duration?: number; // ms; 0 = persistent
}

interface ToastContextType {
  toasts: Toast[];
  show: (toast: Omit<Toast, "id">) => string;
  dismiss: (id: string) => void;
  success: (title: string, message?: string) => string;
  error: (title: string, message?: string) => string;
  info: (title: string, message?: string) => string;
  loading: (title: string, message?: string) => string;
}

const TOAST_CONTEXT_DEFAULT: ToastContextType = {
  toasts: [],
  show: () => "",
  dismiss: () => {},
  success: () => "",
  error: () => "",
  info: () => "",
  loading: () => "",
};

const ToastContext = /*#__PURE__*/ (React as unknown as {
  createContext: (defaultValue: ToastContextType) => React.Context<ToastContextType>;
}).createContext(TOAST_CONTEXT_DEFAULT);

const useToast = (): ToastContextType => {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
};

const ICON_BY_TYPE: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle className="w-5 h-5 text-emerald-400" />,
  error: <AlertCircle className="w-5 h-5 text-rose-400" />,
  info: <AlertCircle className="w-5 h-5 text-white/60" />,
  loading: <Loader2 className="w-5 h-5 text-white animate-spin" />,
};

const BORDER_BY_TYPE: Record<ToastType, string> = {
  success: "border-emerald-500/30",
  error: "border-rose-500/30",
  info: "border-white/20",
  loading: "border-white/20",
};

const BG_BY_TYPE: Record<ToastType, string> = {
  success: "bg-emerald-500/10",
  error: "bg-rose-500/10",
  info: "bg-white/5",
  loading: "bg-white/5",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (toast: Omit<Toast, "id">): string => {
      const id = Math.random().toString(36).slice(2, 9);
      setToasts((prev) => [...prev, { ...toast, id }]);
      if (toast.duration && toast.duration > 0) {
        setTimeout(() => dismiss(id), toast.duration);
      }
      return id;
    },
    [dismiss]
  );

  const success = useCallback(
    (title: string, message?: string): string =>
      show({ title, message, type: "success", duration: 4000 }),
    [show]
  );
  const error = useCallback(
    (title: string, message?: string): string =>
      show({ title, message, type: "error", duration: 6000 }),
    [show]
  );
  const info = useCallback(
    (title: string, message?: string): string =>
      show({ title, message, type: "info", duration: 4000 }),
    [show]
  );
  const loading = useCallback(
    (title: string, message?: string): string =>
      show({ title, message, type: "loading", duration: 0 }),
    [show]
  );

  const value: ToastContextType = useMemo(
    () => ({ toasts, show, dismiss, success, error, info, loading }),
    [toasts, show, dismiss, success, error, info, loading]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Positioned at bottom-right so it never overlaps modals, nav, or role tabs */}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => {
          const Icon = ICON_BY_TYPE[t.type];
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-white shadow-lg transition-opacity ${
                BG_BY_TYPE[t.type]
              } ${BORDER_BY_TYPE[t.type]} animate-in fade-in slide-in-from-right-2 duration-200 max-w-sm`}
            >
              <div className="flex-shrink-0 mt-0.5">{Icon}</div>
              <div className="text-sm leading-relaxed">
                <div className="font-semibold">{t.title}</div>
                {t.message && <div className="text-white/70 text-xs mt-1">{t.message}</div>}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className="ml-2 text-white/50 hover:text-white transition shrink-0"
                aria-label="Dismiss"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export { ToastContext, useToast };
