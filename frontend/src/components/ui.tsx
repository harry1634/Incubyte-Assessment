import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ComponentType, type InputHTMLAttributes, type ReactNode, type SVGProps } from 'react';
import { titleCase, type Category } from '../lib/types';
import { MasksIcon, MicIcon, MusicIcon, SparkleIcon, TrophyIcon, XIcon } from './icons';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
const variants: Record<Variant, string> = {
  primary: 'bg-violet-600 text-white shadow-lg shadow-violet-600/20 hover:bg-violet-700',
  secondary: 'bg-white text-zinc-800 ring-1 ring-zinc-300 hover:bg-zinc-50 hover:ring-zinc-400',
  ghost: 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900',
  danger: 'bg-rose-600 text-white shadow-lg shadow-rose-600/20 hover:bg-rose-700',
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
        disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-400 disabled:shadow-none disabled:ring-0 ${variants[variant]} ${className}`}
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

export const inputClass =
  'w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-violet-500 focus:outline-none focus:ring-4 focus:ring-violet-500/10';

export const labelClass = 'mb-1.5 block text-xs font-bold uppercase tracking-wide text-zinc-600';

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
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input id={id} {...props} aria-invalid={!!error} className={`${inputClass} ${error ? 'border-rose-400' : ''}`} />
      {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {children}
    </div>
  );
}

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

type CategoryStyle = { badge: string; bar: string; icon: IconType; label: string };

const KNOWN_STYLES: Record<string, CategoryStyle> = {
  concert: { badge: 'bg-violet-50 text-violet-700 ring-violet-200', bar: 'bg-violet-500', icon: MusicIcon, label: 'Concerts' },
  conference: { badge: 'bg-sky-50 text-sky-700 ring-sky-200', bar: 'bg-sky-500', icon: MicIcon, label: 'Conferences' },
  sports: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', bar: 'bg-emerald-500', icon: TrophyIcon, label: 'Sports' },
  theatre: { badge: 'bg-amber-50 text-amber-700 ring-amber-200', bar: 'bg-amber-500', icon: MasksIcon, label: 'Theatre' },
};

/** Style for any category; custom categories share one neutral-but-friendly look. */
export const categoryStyle = (category: Category): CategoryStyle =>
  KNOWN_STYLES[category] ?? {
    badge: 'bg-pink-50 text-pink-700 ring-pink-200',
    bar: 'bg-pink-500',
    icon: SparkleIcon,
    label: titleCase(category),
  };

export function CategoryBadge({ category }: { category: Category }) {
  const { badge, icon: Icon } = categoryStyle(category);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${badge}`}>
      <Icon className="size-3.5" />
      {titleCase(category)}
    </span>
  );
}

export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-3xl border border-zinc-200/80 bg-white shadow-sm shadow-zinc-900/5 ${className}`}>{children}</div>;
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="animate-fade-up rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
      <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-violet-50 text-2xl" aria-hidden>
        🎟️
      </div>
      <h3 className="text-lg font-bold text-zinc-900">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500">{body}</p>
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
  wide?: boolean | 'xl';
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
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative max-h-[92vh] w-full animate-pop overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-7 ${wide === 'xl' ? 'sm:max-w-4xl' : wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-xl font-extrabold tracking-tight text-zinc-900">
            {title}
          </h2>
          <button
            data-close
            onClick={onClose}
            aria-label="Close"
            className="-m-1 rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
          >
            <XIcon className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Three short hand-drawn strokes used as a decorative accent. */
export function Sparks({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className={className} aria-hidden>
      <path d="M10 6 6 16M24 14l-12 8M30 26H16" />
    </svg>
  );
}
