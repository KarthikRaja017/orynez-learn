"use client";
import { createContext, useCallback, useContext, useRef, useState, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastKind = "success" | "error" | "info";
type Toast = { id: number; kind: ToastKind; title: string; body?: string };

type ToastApi = {
  success: (title: string, body?: string) => void;
  error: (title: string, body?: string) => void;
  info: (title: string, body?: string) => void;
};

const ToastContext = createContext<ToastApi>({
  success: () => undefined,
  error: () => undefined,
  info: () => undefined,
});

export function useToast(): ToastApi {
  return useContext(ToastContext);
}

const KIND_STYLE: Record<ToastKind, { icon: typeof CheckCircle2; bar: string; tile: string }> = {
  success: { icon: CheckCircle2, bar: "bg-green-gradient", tile: "bg-emerald-50 text-emerald-600 ring-emerald-100" },
  error: { icon: AlertCircle, bar: "bg-pink-gradient", tile: "bg-rose-50 text-rose-600 ring-rose-100" },
  info: { icon: Info, bar: "bg-blue-gradient", tile: "bg-sky-50 text-sky-600 ring-sky-100" },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const push = useCallback((kind: ToastKind, title: string, body?: string) => {
    const id = nextId.current++;
    setToasts((t) => [...t.slice(-3), { id, kind, title, body }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5200);
  }, []);

  const api: ToastApi = {
    success: (title, body) => push("success", title, body),
    error: (title, body) => push("error", title, body),
    info: (title, body) => push("info", title, body),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[min(92vw,380px)] flex-col gap-2.5"
      >
        <AnimatePresence>
          {toasts.map((t) => {
            const s = KIND_STYLE[t.kind];
            const Icon = s.icon;
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, x: 64, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 48, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-2xl border border-line bg-white/95 p-4 pl-5 shadow-pop backdrop-blur-xl"
                role="status"
              >
                <span aria-hidden className={`absolute inset-y-0 left-0 w-1.5 ${s.bar}`} />
                <span className={`rounded-xl p-2 ring-1 ring-inset ${s.tile}`}>
                  <Icon className="h-5 w-5 shrink-0" />
                </span>
                <div className="min-w-0 flex-1 pt-1">
                  <p className="text-sm font-bold text-slate-900">{t.title}</p>
                  {t.body && <p className="mt-0.5 text-sm leading-snug text-slate-500">{t.body}</p>}
                </div>
                <button
                  onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}
                  aria-label="Dismiss notification"
                  className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
