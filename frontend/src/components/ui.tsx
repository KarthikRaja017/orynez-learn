'use client';
import { ReactNode, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import {
  motion,
  AnimatePresence,
  animate,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import {
  X,
  Loader2,
  Search,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';

/* ============================================================
   ORYNEZ LEARN - UI primitives
   Light white theme everywhere; tone="dark" is kept as a legacy alias and renders the same bright surfaces
   Add/edit flows are full PAGES - there is intentionally no Modal here.
   ConfirmDialog exists only for destructive-action confirmation.
   ============================================================ */

export type Tone = 'light' | 'dark';

const cx = (...parts: unknown[]) => parts.filter(Boolean).join(' ');

/** Animated number counter - counts up when scrolled into view. */
export function CountUp({
  value,
  suffix = '',
  className = '',
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, reduce]);
  return (
    <span ref={ref} className={className}>
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

/* ---------------- Motion helpers ---------------- */

export function FadeIn({
  children,
  delay = 0,
  className,
  y = 6,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: Math.min(delay, 0.08), ease: [0.22, 1, 0.36, 1] }}
      className={className}>
      {children}
    </motion.div>
  );
}

export function Stagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.025 } } }}
      className={className}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 6 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className={className}>
      {children}
    </motion.div>
  );
}

/* ---------------- Buttons ---------------- */

type ButtonVariant =
  'primary' | 'secondary' | 'ghost' | 'danger' | 'light' | 'dark-ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-gradient text-white shadow-glow hover:brightness-110 active:brightness-95 disabled:shadow-none',
  secondary:
    'bg-white border border-line text-slate-800 shadow-card hover:border-brand-300 hover:text-brand-700',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  danger:
    'bg-rose-600 text-white shadow-sm hover:bg-rose-500 active:bg-rose-700',
  light:
    'bg-white text-brand-700 border border-brand-200 shadow-card hover:border-brand-400 hover:text-brand-800',
  'dark-ghost': 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
};
const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-11 px-6 text-[15px] rounded-xl gap-2',
};

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  loading = false,
  title,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  loading?: boolean;
  title?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      title={title}
      aria-label={ariaLabel}
      className={cx(
        'inline-flex select-none items-center justify-center font-bold transition-colors duration-200 active:scale-[0.98]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        BUTTON_STYLES[variant],
        BUTTON_SIZES[size],
        className,
      )}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

/** Link styled as a button - use for navigation actions (New course, Edit, …). */
export function ButtonLink({
  href,
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  target,
}: {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  target?: string;
}) {
  return (
    <Link
      href={href}
      target={target}
      className={cx(
        'inline-flex select-none items-center justify-center font-bold transition-all duration-200',
        BUTTON_STYLES[variant],
        BUTTON_SIZES[size],
        className,
      )}>
      {children}
    </Link>
  );
}

/* ---------------- Cards & surfaces ---------------- */

export function Card({
  children,
  className = '',
  tone = 'light',
}: {
  children: ReactNode;
  className?: string;
  tone?: Tone;
}) {
  return (
    <div
      className={cx(
        'rounded-2xl transition-[border-color,box-shadow] duration-300',
        tone === 'light'
          ? 'lms-bento-card'
          : 'glass text-slate-900',
        className,
      )}>
      {children}
    </div>
  );
}

export function Avatar({
  name,
  size = 40,
  className = '',
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const hues = [
    'from-violet-500 to-indigo-600',
    'from-sky-500 to-blue-600',
    'from-fuchsia-500 to-purple-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-rose-500 to-pink-600',
  ];
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: Math.max(11, size * 0.38) }}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-extrabold text-white ring-2 ring-white/20',
        hues[h % hues.length],
        className,
      )}>
      {initials || '?'}
    </span>
  );
}

/* ---------------- Form fields ---------------- */

const fieldLabel = (tone: Tone) =>
  cx('mb-1.5 flex items-center gap-1 text-sm font-bold', 'text-slate-700');

const inputBase = (tone: Tone, error?: string) =>
  cx(
    'w-full rounded-xl px-3.5 text-sm font-medium outline-none transition',
    'border border-line bg-white text-slate-900 placeholder:text-slate-400 shadow-[inset_0_1px_2px_rgba(16,24,64,0.04)] focus:border-brand-400 focus:ring-4 focus:ring-brand-100',
    error && '!border-rose-300 focus:!ring-rose-100',
  );

export function Field({
  label,
  hint,
  error,
  required,
  tone = 'light',
  children,
  htmlFor,
}: {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  tone?: Tone;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className={fieldLabel(tone)}>
          {label}
          {required && (
            <span className="text-rose-500" aria-hidden>
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p
          role="alert"
          className="mt-1.5 text-[13px] font-semibold text-rose-500">
          {error}
        </p>
      ) : hint ? (
        <p className={cx('mt-1.5 text-[13px]', 'text-slate-500')}>{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({
  label,
  hint,
  error,
  required,
  tone = 'light',
  icon,
  className = '',
  ...props
}: {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  tone?: Tone;
  icon?: ReactNode;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      tone={tone}
      htmlFor={id}>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </span>
        )}
        <input
          id={id}
          aria-invalid={!!error}
          {...props}
          className={cx(
            inputBase(tone, error),
            'h-11',
            icon && 'pl-10',
            className,
          )}
        />
      </div>
    </Field>
  );
}

export function PasswordInput({
  label,
  hint,
  error,
  required,
  tone = 'light',
  className = '',
  ...props
}: {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  tone?: Tone;
  className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      tone={tone}
      htmlFor={id}>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          aria-invalid={!!error}
          {...props}
          className={cx(inputBase(tone, error), 'h-11 pr-11', className)}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className={cx(
            'absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 transition',
            'text-slate-400 hover:bg-slate-100 hover:text-slate-700',
          )}>
          {show ? (
            <EyeOff className="h-4.5 w-4.5" />
          ) : (
            <Eye className="h-4.5 w-4.5" />
          )}
        </button>
      </div>
    </Field>
  );
}

export function Textarea({
  label,
  hint,
  error,
  required,
  tone = 'light',
  className = '',
  rows = 4,
  ...props
}: {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  tone?: Tone;
  className?: string;
} & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      tone={tone}
      htmlFor={id}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={!!error}
        {...props}
        className={cx(
          inputBase(tone, error),
          'resize-y py-2.5 leading-relaxed',
          className,
        )}
      />
    </Field>
  );
}

export function Select({
  label,
  hint,
  error,
  required,
  tone = 'light',
  children,
  className = '',
  ...props
}: {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  tone?: Tone;
  children: ReactNode;
  className?: string;
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      tone={tone}
      htmlFor={id}>
      <select
        id={id}
        aria-invalid={!!error}
        {...props}
        className={cx(
          inputBase(tone, error),
          'h-11',
          tone === 'dark' && '[&>option]:text-slate-900',
          className,
        )}>
        {children}
      </select>
    </Field>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  tone = 'light',
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  tone?: Tone;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cx(
        'flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-left transition',
        'border-line bg-white hover:border-brand-200',
      )}>
      <span>
        <span className={cx('block text-sm font-bold', 'text-slate-800')}>
          {label}
        </span>
        {description && (
          <span className={cx('mt-0.5 block text-[13px]', 'text-slate-500')}>
            {description}
          </span>
        )}
      </span>
      <span
        className={cx(
          'relative h-6.5 w-12 shrink-0 rounded-full transition-colors duration-200',
          checked ? 'bg-brand-gradient' : 'bg-slate-200',
        )}>
        <span
          className={cx(
            'absolute top-0.5 h-5.5 w-5.5 rounded-full bg-white shadow transition-all duration-200',
            checked ? 'left-[24px]' : 'left-0.5',
          )}
        />
      </span>
    </button>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search…',
  tone = 'light',
  className = '',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div className={cx('relative', className)}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cx(inputBase(tone), 'h-11 pl-10')}
      />
      {value && (
        <button
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

/* ---------------- Badges, progress, stats ---------------- */

export function Badge({
  children,
  tone = 'slate',
  dot = false,
}: {
  children: ReactNode;
  tone?:
    | 'slate'
    | 'green'
    | 'violet'
    | 'amber'
    | 'rose'
    | 'blue'
    | 'dark'
    | 'teal'
    | 'pink'
    | 'orange';
  dot?: boolean;
}) {
  const tones: Record<string, string> = {
    slate: 'bg-slate-100 text-slate-700 ring-slate-200',
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    violet: 'bg-brand-50 text-brand-700 ring-brand-200',
    amber: 'bg-amber-50 text-amber-800 ring-amber-200',
    rose: 'bg-rose-50 text-rose-700 ring-rose-200',
    blue: 'bg-sky-50 text-sky-700 ring-sky-200',
    dark: 'bg-slate-100 text-slate-700 ring-slate-200',
    teal: 'bg-teal-50 text-teal-700 ring-teal-200',
    pink: 'bg-pink-50 text-pink-700 ring-pink-200',
    orange: 'bg-orange-50 text-orange-700 ring-orange-200',
  };
  const dots: Record<string, string> = {
    slate: 'bg-slate-400',
    green: 'bg-emerald-500',
    violet: 'bg-brand-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500',
    blue: 'bg-sky-500',
    dark: 'bg-slate-300',
    teal: 'bg-teal-500',
    pink: 'bg-pink-500',
    orange: 'bg-orange-500',
  };
  return (
    <span
      className={cx(
        'inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold ring-1 ring-inset',
        tones[tone],
      )}>
      {dot && <span className={cx('h-1.5 w-1.5 rounded-full', dots[tone])} />}
      {children}
    </span>
  );
}

export function ProgressBar({
  value,
  className = '',
  tone = 'light',
  height = 'h-2',
}: {
  value: number;
  className?: string;
  tone?: Tone;
  height?: string;
}) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cx(
        'w-full overflow-hidden rounded-full',
        height,
        'bg-slate-100',
        className,
      )}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="progress-stripes h-full rounded-full bg-gradient-to-r from-brand-500 via-brand-600 to-indigo-600"
      />
    </div>
  );
}

export function ProgressRing({
  value,
  size = 96,
  tone = 'dark',
  label,
}: {
  value: number;
  size?: number;
  tone?: Tone;
  label?: string;
}) {
  const stroke = Math.max(6, size * 0.09);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, value));
  const gid = useId();
  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="55%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#e8eaf4"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gid})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (c * pct) / 100 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cx('font-display font-extrabold', 'text-slate-900')}
          style={{ fontSize: size * 0.24 }}>
          {Math.round(pct)}%
        </span>
        {label && (
          <span className={cx('text-[11px] font-semibold', 'text-slate-500')}>
            {label}
          </span>
        )}
      </span>
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
  icon,
  accent = 'violet',
  tone = 'light',
  spark,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  icon: ReactNode;
  accent?: 'violet' | 'blue' | 'emerald' | 'amber' | 'rose';
  tone?: Tone;
  spark?: number[];
}) {
  const accents: Record<string, string> = {
    violet: 'bg-violet-gradient text-white shadow-glow',
    blue: 'bg-blue-gradient text-white shadow-[0_8px_24px_-8px_rgba(37,99,235,0.55)]',
    emerald:
      'bg-teal-gradient text-white shadow-[0_8px_24px_-8px_rgba(13,148,136,0.55)]',
    amber:
      'bg-orange-gradient text-white shadow-[0_8px_24px_-8px_rgba(234,88,12,0.55)]',
    rose: 'bg-pink-gradient text-white shadow-[0_8px_24px_-8px_rgba(219,39,119,0.55)]',
  };
  const sparkColor: Record<string, string> = {
    violet: '#7c3aed',
    blue: '#0ea5e9',
    emerald: '#10b981',
    amber: '#f59e0b',
    rose: '#f43f5e',
  };
  const glowTint: Record<string, string> = {
    violet: 'rgba(124, 58, 237, 0.16)',
    blue: 'rgba(14, 165, 233, 0.16)',
    emerald: 'rgba(16, 185, 129, 0.16)',
    amber: 'rgba(245, 158, 11, 0.18)',
    rose: 'rgba(244, 63, 94, 0.16)',
  };
  const max = spark ? Math.max(...spark, 1) : 1;
  const pts = spark && spark.length > 1
    ? spark.map((v, i) => ({
        x: (i / (spark.length - 1)) * 78 + 1,
        y: 26 - (v / max) * 21,
      }))
    : [];
  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaD = pts.length ? `${lineD} L${pts[pts.length - 1].x.toFixed(1)},29 L${pts[0].x.toFixed(1)},29 Z` : '';
  const gradId = useId().replace(/:/g, '');
  return (
    <Card tone={tone} className="card-hover group relative h-full overflow-hidden p-5">
      <span
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-70 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: glowTint[accent] }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <span
          className={cx(
            'inline-flex rounded-xl p-2.5 ring-1 ring-inset ring-white/25 transition-transform duration-300 group-hover:scale-105',
            accents[accent],
          )}>
          {icon}
        </span>
        {pts.length > 1 && (
          <svg
            width="80"
            height="30"
            viewBox="0 0 80 30"
            aria-hidden
            className="mt-1 shrink-0 overflow-visible">
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={sparkColor[accent]} stopOpacity="0.34" />
                <stop offset="100%" stopColor={sparkColor[accent]} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={areaD} fill={`url(#${gradId})`} />
            <path
              d={lineD}
              fill="none"
              stroke={sparkColor[accent]}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      <p className="lms-tabular relative mt-4 font-display text-[30px] font-extrabold leading-none tracking-[-0.03em] text-[#14102e]">
        {typeof value === 'number' ? <CountUp value={value} /> : value}
      </p>
      <p className="relative mt-2 text-sm font-bold text-slate-700">
        {label}
      </p>
      {sub && (
        <p className="relative mt-0.5 text-[12.5px] font-medium text-slate-400">
          {sub}
        </p>
      )}
    </Card>
  );
}

/* ---------------- States: skeleton / empty / error / loading ---------------- */

export function Skeleton({
  className = '',
  tone = 'light',
}: {
  className?: string;
  tone?: Tone;
}) {
  return (
    <div
      aria-hidden
      className={cx('rounded-2xl', 'skeleton-light', className)}
    />
  );
}

export function SkeletonCards({
  count = 6,
  tone = 'light',
}: {
  count?: number;
  tone?: Tone;
}) {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
      aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={cx(
            'overflow-hidden rounded-2xl',
            'border border-line bg-white shadow-card',
          )}>
          <Skeleton tone={tone} className="h-44 !rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton tone={tone} className="h-5 w-3/4" />
            <Skeleton tone={tone} className="h-4 w-1/2" />
            <Skeleton tone={tone} className="h-2.5 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonRows({
  count = 6,
  tone = 'light',
}: {
  count?: number;
  tone?: Tone;
}) {
  return (
    <div
      className={cx(
        'space-y-3 rounded-2xl p-5',
        'border border-line bg-white shadow-card',
      )}
      aria-busy="true"
      aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton tone={tone} className="h-10 w-10 !rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton tone={tone} className="h-4 w-1/3" />
            <Skeleton tone={tone} className="h-3 w-1/2" />
          </div>
          <Skeleton tone={tone} className="h-6 w-20 !rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
  illustration,
  tone = 'light',
}: {
  title: string;
  body?: string;
  action?: ReactNode;
  illustration?: ReactNode;
  tone?: Tone;
}) {
  return (
    <div
      className={cx(
        'flex flex-col items-center justify-center rounded-2xl px-6 py-10 text-center',
        'border border-dashed border-brand-200 bg-gradient-to-b from-white to-brand-50/50',
      )}>
      {illustration && (
        <div className="mb-4 w-full max-w-[200px]">{illustration}</div>
      )}
      <p className={cx('font-display text-lg font-bold', 'text-slate-900')}>
        {title}
      </p>
      {body && (
        <p
          className={cx(
            'mt-1.5 max-w-md text-sm leading-relaxed',
            'text-slate-500',
          )}>
          {body}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  tone = 'light',
  title = 'Something went wrong',
}: {
  message: string;
  onRetry?: () => void;
  tone?: Tone;
  title?: string;
}) {
  return (
    <div
      role="alert"
      className={cx(
        'flex flex-col items-center rounded-2xl px-6 py-10 text-center',
        'border border-rose-200 bg-rose-50',
      )}>
      <span className={cx('rounded-2xl p-3', 'bg-rose-100 text-rose-600')}>
        <AlertTriangle className="h-6 w-6" />
      </span>
      <p className={cx('mt-4 font-display text-lg font-bold', 'text-rose-900')}>
        {title}
      </p>
      <p className={cx('mt-1 max-w-md text-sm', 'text-rose-700')}>{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function Loading({
  label = 'Loading…',
  tone = 'light',
}: {
  label?: string;
  tone?: Tone;
}) {
  return (
    <div
      className={cx(
        'flex items-center justify-center gap-2.5 py-12',
        'text-slate-500',
      )}>
      <Loader2 className="h-5 w-5 animate-spin text-brand-500" />
      <span className="text-sm font-semibold">{label}</span>
    </div>
  );
}

/* ---------------- Navigation aids ---------------- */

export function Breadcrumbs({
  items,
  tone = 'light',
}: {
  items: Array<{ label: string; href?: string }>;
  tone?: Tone;
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex min-w-0 items-center gap-1.5">
              {i > 0 && (
                <ChevronRight className={cx('h-3.5 w-3.5', 'text-slate-300')} />
              )}
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className={cx(
                    'font-semibold transition hover:text-brand-500',
                    'text-slate-500',
                  )}>
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? 'page' : undefined}
                  className={cx(
                    'max-w-[220px] truncate font-bold sm:max-w-xs',
                    'text-slate-900',
                  )}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  tone = 'light',
}: {
  tabs: Array<{ value: T; label: string; count?: number }>;
  value: T;
  onChange: (v: T) => void;
  tone?: Tone;
}) {
  const pillId = useId();
  return (
    <div
      role="tablist"
      className={cx(
        'inline-flex max-w-full flex-wrap gap-1 rounded-2xl p-1',
        'bg-white shadow-card ring-1 ring-inset ring-line',
      )}>
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.value)}
            className={cx(
              'inline-flex h-9 items-center gap-2 rounded-xl px-3.5 text-sm font-bold transition-colors',
              active
                ? 'bg-brand-gradient text-white shadow-glow'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
            )}>
            {t.label}
            {t.count !== undefined && (
              <span
                className={cx(
                  'relative rounded-full px-1.5 py-0.5 text-[11px] font-extrabold leading-none',
                  active
                    ? 'bg-white/25 text-white'
                    : 'bg-slate-100 text-slate-500',
                )}>
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Pagination({
  page,
  pageCount,
  onPage,
  tone = 'light',
}: {
  page: number;
  pageCount: number;
  onPage: (p: number) => void;
  tone?: Tone;
}) {
  if (pageCount <= 1) return null;
  const pages: Array<number | '…'> = [];
  for (let i = 1; i <= pageCount; i++) {
    if (i === 1 || i === pageCount || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== '…') pages.push('…');
  }
  const btn = (active: boolean) =>
    cx(
      'inline-flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-sm font-bold transition',
      active
        ? 'bg-brand-gradient text-white shadow-glow'
        : 'bg-white text-slate-600 ring-1 ring-inset ring-line hover:text-brand-700',
    );
  return (
    <nav
      aria-label="Pagination"
      className="mt-6 flex items-center justify-center gap-1.5">
      <button
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className={cx(btn(false), 'disabled:opacity-40')}>
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`e${i}`} className="px-1 text-slate-400">
            …
          </span>
        ) : (
          <button
            key={p}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onPage(p)}
            className={btn(p === page)}>
            {p}
          </button>
        ),
      )}
      <button
        aria-label="Next page"
        disabled={page >= pageCount}
        onClick={() => onPage(page + 1)}
        className={cx(btn(false), 'disabled:opacity-40')}>
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}

/* ---------------- Form page scaffolding (add / edit PAGES, never modals) ---------------- */

export function FormSection({
  title,
  description,
  children,
  tone = 'light',
}: {
  title: string;
  description?: string;
  children: ReactNode;
  tone?: Tone;
}) {
  return (
    <Card tone={tone} className="p-5 md:p-6">
      <h2 className={cx('font-display text-base font-bold', 'text-slate-900')}>
        {title}
      </h2>
      {description && (
        <p className={cx('mt-1 text-sm', 'text-slate-500')}>{description}</p>
      )}
      <div className="mt-4 space-y-4">{children}</div>
    </Card>
  );
}

export function FormActions({
  onCancel,
  submitLabel,
  submitting = false,
  disabled = false,
  cancelLabel = 'Cancel',
  tone = 'light',
}: {
  onCancel: () => void;
  submitLabel: string;
  submitting?: boolean;
  disabled?: boolean;
  cancelLabel?: string;
  tone?: Tone;
}) {
  return (
    <div
      className={cx(
        'sticky bottom-4 z-20 flex flex-wrap items-center justify-end gap-3 rounded-2xl p-3 shadow-lift',
        'border border-line bg-white/95 backdrop-blur',
      )}>
      <Button type="button" variant="ghost" onClick={onCancel}>
        {cancelLabel}
      </Button>
      <Button
        type="submit"
        loading={submitting}
        disabled={disabled}
        className="min-w-40">
        {submitLabel}
      </Button>
    </div>
  );
}

/* ---------------- Tables ---------------- */

export function TableShell({
  children,
  tone = 'light',
  className = '',
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div
      className={cx(
        'overflow-hidden rounded-2xl',
        'border border-line bg-white shadow-card',
        className,
      )}>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

export const thClass = (tone: Tone = 'light') =>
  cx(
    'px-4 py-3 text-left text-[11px] font-extrabold uppercase tracking-[0.08em] first:pl-5 last:pr-5',
    'text-slate-400',
  );
export const tdClass = 'px-4 py-3.5 align-middle first:pl-5 last:pr-5';
export const trClass = (tone: Tone = 'light') =>
  cx('border-t transition-colors', 'border-slate-100 hover:bg-brand-50/40');

/* ---------------- Confirm dialog (destructive actions only) ---------------- */

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel = 'Delete',
  busy = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  body: string;
  confirmLabel?: string;
  busy?: boolean;
}) {
  const confirmRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-end justify-center bg-ink-950/60 p-4 backdrop-blur-sm sm:items-center"
          onClick={onClose}
          role="alertdialog"
          aria-modal="true"
          aria-label={title}>
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-pop"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-4">
              <span className="rounded-2xl bg-rose-50 p-3 text-rose-600 ring-1 ring-inset ring-rose-100">
                <AlertTriangle className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                  {body}
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <span ref={confirmRef as never}>
                <Button variant="danger" loading={busy} onClick={onConfirm}>
                  {confirmLabel}
                </Button>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
