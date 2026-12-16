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

const KIND_STYLE: Record<ToastKind, { icon: typeof CheckCircle2; ring: string; iconColor: string }> = {
  success: { icon: CheckCircle2, ring: "border-emerald-400/40", iconColor: "text-emerald-400" },
  error: { icon: AlertCircle, ring: "border-rose-400/40", iconColor: "text-rose-400" },
  info: { icon: Info, ring: "border-sky-400/40", iconColor: "text-sky-400" },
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
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className={`pointer-events-auto flex items-start gap-3 rounded-2xl border bg-[#0d1230]/95 p-4 shadow-pop backdrop-blur-xl ${s.ring}`}
                role="status"
              >
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${s.iconColor}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-white">{t.title}</p>
                  {t.body && <p className="mt-0.5 text-sm leading-snug text-slate-300">{t.body}</p>}
                </div>
                <button
                  onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}
                  aria-label="Dismiss notification"
                  className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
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
