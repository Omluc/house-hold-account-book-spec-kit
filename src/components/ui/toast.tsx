"use client";

import { X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

export type Toast = {
  id: string;
  title?: string;
  message: string;
  variant?: "info" | "success" | "error";
  duration?: number;
};

type ToastContextValue = {
  toasts: Toast[];
  push: (toast: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (toast: Omit<Toast, "id">) => {
      const id = crypto.randomUUID();
      const duration = toast.duration ?? 3000;
      setToasts((prev) => [...prev, { ...toast, id }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toasts, push, dismiss }), [toasts, push, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {mounted && createPortal(<ToastViewport toasts={toasts} onClose={dismiss} />, document.body)}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}

function ToastViewport({ toasts, onClose }: { toasts: Toast[]; onClose: (id: string) => void }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        toasts.forEach((t) => {
          onClose(t.id);
        });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [toasts, onClose]);

  return (
    <div className="fixed inset-x-0 top-4 z-50 flex flex-col items-center gap-3 px-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex w-full max-w-md items-start gap-3 rounded-lg border px-4 py-3 shadow-md backdrop-blur bg-white/90 ${
            toast.variant === "success"
              ? "border-emerald-200"
              : toast.variant === "error"
                ? "border-rose-200"
                : "border-zinc-200"
          }`}
        >
          <div
            className={`mt-1 h-2 w-2 rounded-full ${
              toast.variant === "success"
                ? "bg-emerald-500"
                : toast.variant === "error"
                  ? "bg-rose-500"
                  : "bg-blue-500"
            }`}
            aria-hidden
          />
          <div className="flex-1 text-sm text-zinc-800">
            {toast.title && <p className="font-semibold text-zinc-900">{toast.title}</p>}
            <p>{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={() => onClose(toast.id)}
            className="text-zinc-400 hover:text-zinc-600"
            aria-label="閉じる"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
