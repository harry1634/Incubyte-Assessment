import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import type { Category } from '../lib/types';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
const variants: Record<Variant, string> = {
  primary:
    'bg-gradient-to-b from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-900/40 ring-1 ring-inset ring-white/15 hover:from-violet-400 hover:to-indigo-500',
  secondary: 'bg-white/5 text-zinc-100 ring-1 ring-white/10 hover:bg-white/10',
  ghost: 'text-zinc-300 hover:bg-white/5 hover:text-white',
  danger: 'bg-rose-500/10 text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-500/20',
};

export function Button({
  variant = 'primary',
  loading = false,
  className = '',
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition
        disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:brightness-100 ${variants[variant]} ${className}`}
    >
      {loading && <Spinner className="size-4" />}
      {children}
    </button>
  );
}

export function Spinner({ className = 'size-6' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Field({
  label,
  error,
  hint,
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
        {label}
      </label>
      <input
        id={id}
        {...props}
        aria-invalid={!!error}
        className={`w-full rounded-xl border bg-ink-900/80 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 transition
          focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30
          ${error ? 'border-rose-500/60' : 'border-white/10'}`}
      />
      {error ? <p className="mt-1 text-xs text-rose-300">{error}</p> : hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

export const inputClass =
  'w-full rounded-xl border border-white/10 bg-ink-900/80 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30';

export function Alert({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
      {children}
    </div>
  );
}

export const categoryStyles: Record<Category, { badge: string; stub: string; accent: string; bar: string; icon: string }> = {
  concert: {
    badge: 'bg-violet-500/10 text-violet-300 ring-violet-400/25',
    stub: 'from-violet-500/30 via-violet-500/10 to-transparent',
    accent: 'text-violet-300',
    bar: 'from-violet-400 to-violet-600',
    icon: '♪',
  },
  conference: {
    badge: 'bg-sky-500/10 text-sky-300 ring-sky-400/25',
    stub: 'from-sky-500/30 via-sky-500/10 to-transparent',
    accent: 'text-sky-300',
    bar: 'from-sky-400 to-sky-600',
    icon: '◆',
  },
  sports: {
    badge: 'bg-emerald-500/10 text-emerald-300 ring-emerald-400/25',
    stub: 'from-emerald-500/30 via-emerald-500/10 to-transparent',
    accent: 'text-emerald-300',
    bar: 'from-emerald-400 to-emerald-600',
    icon: '⚑',
  },
  theatre: {
    badge: 'bg-amber-500/10 text-amber-300 ring-amber-400/25',
    stub: 'from-amber-500/30 via-amber-500/10 to-transparent',
    accent: 'text-amber-300',
    bar: 'from-amber-400 to-amber-600',
    icon: '✦',
  },
};

export function CategoryBadge({ category }: { category: Category }) {
  const s = categoryStyles[category];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ${s.badge}`}>
      <span aria-hidden>{s.icon}</span>
      {category}
    </span>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="animate-fade-up rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center">
      <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-white/5 text-2xl" aria-hidden>
        🎟️
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-400">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/** Accessible modal: Escape and backdrop close it, focus moves inside, page scroll is locked. */
export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.querySelector<HTMLElement>('input, button:not([data-close])')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative max-h-[92vh] w-full animate-pop overflow-y-auto rounded-t-3xl border border-white/10 bg-ink-800 p-6 shadow-2xl sm:rounded-3xl ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-lg font-bold text-white">
            {title}
          </h2>
          <button
            data-close
            onClick={onClose}
            aria-label="Close"
            className="-m-1 rounded-lg p-1 text-zinc-400 hover:bg-white/5 hover:text-white"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
