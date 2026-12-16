"use client";
import { ReactNode, useState } from "react";
import { X, Loader2, Search } from "lucide-react";

export function Button({ children, onClick, variant = "primary", className = "", type = "button", disabled = false, title }: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "ghost" | "danger" | "light";
  className?: string; type?: "button" | "submit"; disabled?: boolean; title?: string;
}) {
  const styles = {
    primary: "bg-violet-600 hover:bg-violet-700 text-white shadow-sm",
    secondary: "bg-white border border-slate-200 hover:bg-slate-50 text-slate-800",
    ghost: "hover:bg-slate-100 text-slate-700",
    danger: "bg-rose-600 hover:bg-rose-700 text-white",
    light: "bg-white/10 hover:bg-white/20 text-white border border-white/20",
  }[variant];
  return <button type={type} disabled={disabled} onClick={onClick} title={title}
    className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${styles} ${className}`}>{children}</button>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

export function Input({ label, ...props }: { label?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label className="block">
    {label && <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>}
    <input {...props} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100" />
  </label>;
}

export function Textarea({ label, ...props }: { label?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <label className="block">
    {label && <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>}
    <textarea {...props} rows={3} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100" />
  </label>;
}

export function Select({ label, children, ...props }: { label?: string; children: ReactNode } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <label className="block">
    {label && <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>}
    <select {...props} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100">{children}</select>
  </label>;
}

export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "green" | "violet" | "amber" | "rose" | "blue" }) {
  const tones: Record<string, string> = {
    slate: "bg-slate-100 text-slate-700", green: "bg-emerald-100 text-emerald-700",
    violet: "bg-violet-100 text-violet-700", amber: "bg-amber-100 text-amber-800",
    rose: "bg-rose-100 text-rose-700", blue: "bg-sky-100 text-sky-700",
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function ProgressBar({ value, className = "" }: { value: number; className?: string }) {
  return <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-200 ${className}`}>
    <div className="h-full rounded-full bg-violet-600 transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
  </div>;
}

export function ProgressRing({ value, size = 72 }: { value: number; size?: number }) {
  const r = (size - 10) / 2, c = 2 * Math.PI * r;
  return <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={6} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#7c3aed" strokeWidth={6} strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c - (c * value) / 100} />
    </svg>
    <span className="absolute text-sm font-bold text-slate-800">{Math.round(value)}%</span>
  </div>;
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200 ${className}`} />;
}

export function EmptyState({ title, body }: { title: string; body?: string }) {
  return <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
    <p className="text-base font-bold text-slate-800">{title}</p>
    {body && <p className="mt-1 max-w-md text-sm text-slate-500">{body}</p>}
  </div>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-8 text-center">
    <p className="font-bold text-rose-800">Something went wrong</p>
    <p className="mt-1 text-sm text-rose-600">{message}</p>
    {onRetry && <Button variant="secondary" className="mt-4" onClick={onRetry}>Try again</Button>}
  </div>;
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-slate-100"><X className="h-5 w-5 text-slate-500" /></button>
      </div>
      {children}
    </div>
  </div>;
}

export function ConfirmDialog({ open, onClose, onConfirm, title, body }: {
  open: boolean; onClose: () => void; onConfirm: () => void; title: string; body: string;
}) {
  return <Modal open={open} onClose={onClose} title={title}>
    <p className="text-sm text-slate-600">{body}</p>
    <div className="mt-6 flex justify-end gap-2">
      <Button variant="secondary" onClick={onClose}>Cancel</Button>
      <Button variant="danger" onClick={() => { onConfirm(); onClose(); }}>Confirm</Button>
    </div>
  </Modal>;
}

export function SearchInput({ value, onChange, placeholder = "Search…" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <div className="relative">
    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100" />
  </div>;
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
    <Loader2 className="h-5 w-5 animate-spin" /><span className="text-sm font-medium">{label}</span>
  </div>;
}
