import { useState, type ComponentType, type InputHTMLAttributes, type SVGProps } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import {
  ArrowRightIcon,
  BoltIcon,
  CalendarCheckIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  MapPinIcon,
  MasksIcon,
  MusicIcon,
  TicketIcon,
  TrophyIcon,
  UserIcon,
} from '../components/icons';
import { Logo } from '../components/Layout';
import { Spinner } from '../components/ui';

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

/** Login and registration share one light, photo-led layout; `mode` decides which form is shown. */
export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const isLogin = mode === 'login';

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isLogin) await login(form.email, form.password, remember);
      else await register(form.name, form.email, form.password, remember);
      const from = (location.state as { from?: string } | null)?.from ?? '/';
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex flex-1 overflow-hidden bg-gradient-to-br from-white via-violet-50/40 to-white text-zinc-900">
      <Backdrop />

      <div className="relative z-10 mx-auto grid w-full max-w-[90rem] items-center gap-10 px-5 pb-16 pt-8 sm:px-10 lg:grid-cols-[minmax(0,1fr)_27rem] lg:gap-12 lg:pb-40 lg:pt-10 xl:grid-cols-[minmax(0,1fr)_29rem]">
        {/* Pitch + collage; the feature row runs under the headline */}
        <section className="hidden animate-fade-up items-center gap-x-8 lg:grid xl:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
          <div>
            <Logo tone="light" size="lg" />
            <span className="mt-9 inline-flex w-fit items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-sm font-semibold text-zinc-700 shadow-sm">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              Live seat availability
            </span>
            <h1 className="relative mt-7 text-5xl font-extrabold leading-[1.04] tracking-tight text-zinc-950 xl:text-[3.6rem]">
              <Sparks className="absolute -right-2 -top-6 hidden w-10 text-violet-500 xl:block" />
              Your next great night out is one{' '}
              <span className="relative inline-block whitespace-nowrap">
                <span className="bg-gradient-to-r from-violet-600 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">tap away.</span>
                <svg viewBox="0 0 200 12" className="absolute -bottom-3 left-[4%] w-[88%] text-fuchsia-400" fill="none" aria-hidden>
                  <path d="M3 9c50-6 120-8 194-4" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-zinc-600">
              Concerts, conferences, sports and theatre. Grab seats before they sell out and manage every booking in one place.
            </p>

            <ul className="mt-12 grid max-w-lg grid-cols-3 gap-4">
              <Feature icon={TicketIcon} title="No overselling" body="Seats are locked atomically" />
              <Feature icon={BoltIcon} title="Instant booking" body="Confirmed in one click" />
              <Feature icon={CalendarCheckIcon} title="Free cancellation" body="Until the doors open" />
            </ul>
          </div>

          <Collage />
        </section>

        {/* Form card */}
        <section className="mx-auto w-full max-w-md animate-fade-up lg:max-w-none">
          <div className="mb-8 flex flex-col items-center gap-6 lg:hidden">
            <Logo tone="light" />
            <PhotoStrip />
          </div>
          <div className="rounded-[2rem] border border-white bg-white/85 p-7 shadow-[0_30px_80px_-24px_rgba(91,33,182,0.28)] ring-1 ring-zinc-200/70 backdrop-blur-xl sm:p-10">
            <h2 className="text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-[2.6rem]">
              {isLogin ? 'Welcome back' : 'Create your account'} <span className="inline-block origin-[70%_70%] hover:animate-[wave_0.6s_ease-in-out]">👋</span>
            </h2>
            <p className="mt-2 text-zinc-500">
              {isLogin ? 'Log in to book and manage your tickets.' : 'Start booking in less than a minute.'}
            </p>

            <form onSubmit={submit} className="mt-8 space-y-5">
              {!isLogin && (
                <AuthField label="Full name" icon={UserIcon} value={form.name} onChange={update('name')} required autoComplete="name" placeholder="Ada Lovelace" />
              )}
              <AuthField
                label="Email"
                icon={MailIcon}
                type="email"
                value={form.email}
                onChange={update('email')}
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
              <AuthField
                label="Password"
                icon={LockIcon}
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={update('password')}
                required
                minLength={isLogin ? undefined : 8}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                placeholder={isLogin ? '••••••••' : 'At least 8 characters'}
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                  >
                    {showPassword ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
                  </button>
                }
              />

              <label className="flex w-fit cursor-pointer select-none items-center gap-3 text-sm font-medium text-zinc-700" title="Stay signed in on this device after closing the browser">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="size-5 cursor-pointer rounded-md accent-violet-600"
                />
                Remember me
              </label>

              {error && (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-700 py-4 text-base font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:from-violet-500 hover:to-indigo-600 hover:shadow-xl hover:shadow-violet-600/30 disabled:opacity-60"
              >
                {submitting && <Spinner className="size-5" />}
                {isLogin ? 'Log in' : 'Create account'}
                {!submitting && <ArrowRightIcon className="size-5 transition group-hover:translate-x-0.5" />}
              </button>
            </form>

            <div className="mt-7 border-t border-zinc-200/80 pt-6 text-center text-zinc-500">
              {isLogin ? 'New here? ' : 'Already have an account? '}
              <Link to={isLogin ? '/register' : '/login'} className="font-bold text-violet-600 hover:text-violet-700">
                {isLogin ? 'Create an account' : 'Log in'}
              </Link>
            </div>
          </div>
        </section>
      </div>

      <CrowdBand />
    </div>
  );
}

function AuthField({
  label,
  icon: Icon,
  trailing,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; icon: IconType; trailing?: React.ReactNode }) {
  const id = `auth-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold uppercase tracking-wide text-zinc-800">
        {label}
      </label>
      <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 transition focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-500/10">
        <Icon className="size-5 shrink-0 text-zinc-500" />
        <input
          id={id}
          {...props}
          className="min-w-0 flex-1 bg-transparent py-3.5 text-base text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
        />
        {trailing}
      </div>
    </div>
  );
}

function Feature({ icon: Icon, title, body }: { icon: IconType; title: string; body: string }) {
  return (
    <li>
      <span className="grid size-12 place-items-center rounded-2xl bg-violet-100/70 text-violet-600 ring-1 ring-violet-200/60">
        <Icon className="size-6" />
      </span>
      <p className="mt-4 whitespace-nowrap text-[15px] font-bold text-zinc-900">{title}</p>
      <p className="mt-1 text-sm leading-snug text-zinc-500">{body}</p>
    </li>
  );
}

function Sparks({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className={className} aria-hidden>
      <path d="M10 6 6 16M24 14l-12 8M30 26H16" />
    </svg>
  );
}

/** Soft violet washes, including the curved shape in the top-right corner. */
function Backdrop() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="absolute -right-24 -top-32 size-[30rem] rounded-full bg-gradient-to-br from-fuchsia-300/50 via-violet-300/40 to-transparent blur-2xl" />
      <div className="absolute -left-40 -top-40 size-[34rem] rounded-full bg-violet-100/70 blur-3xl" />
      <div className="absolute bottom-24 right-[30%] size-[26rem] rounded-full bg-indigo-100/60 blur-3xl" />
    </div>
  );
}

/** The raised-hands crowd photo along the bottom edge, tinted violet and faded into the page. */
function CrowdBand() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 h-32 overflow-hidden [mask-image:linear-gradient(to_top,black_40%,transparent)] sm:h-44"
      aria-hidden
    >
      <img
        src="/images/crowd.jpg"
        alt=""
        className="absolute inset-0 size-full object-cover object-[50%_66%] grayscale contrast-125"
      />
      <div className="absolute inset-0 bg-violet-600 mix-blend-color" />
      <div className="absolute inset-0 bg-gradient-to-t from-violet-800 to-violet-500 mix-blend-screen" />
    </div>
  );
}

/** "DEC 16"-style date six days out, matching when the seeded Neon Nights event happens. */
function sampleTicketDate() {
  const d = new Date();
  d.setDate(d.getDate() + 6);
  return {
    month: d.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
    day: d.toLocaleDateString('en-IN', { day: '2-digit' }),
  };
}

function PhotoLabel({ icon: Icon, children, className = '' }: { icon: IconType; children: string; className?: string }) {
  return (
    <span className={`absolute inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-sm font-bold text-white ring-1 ring-white/25 backdrop-blur-md ${className}`}>
      <Icon className="size-4" />
      {children}
    </span>
  );
}

/** Three labelled, tilted event photos with a sample ticket and decorative accents. */
function Collage() {
  const frame = 'absolute overflow-hidden rounded-[1.75rem] border-[5px] border-white shadow-2xl shadow-violet-900/25';
  const { month, day } = sampleTicketDate();
  return (
    <div className="relative mx-auto hidden aspect-[4/5] w-full max-w-[27rem] xl:block" aria-hidden>
      {/* Orbit swirl */}
      <svg viewBox="0 0 400 500" className="absolute inset-0 size-full text-violet-300" fill="none">
        <path d="M60 330c-60 60 10 120 120 110s220-80 210-170" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <circle cx="62" cy="330" r="7" fill="currentColor" />
      </svg>
      <div className="absolute left-[14%] top-[26%] size-[70%] rounded-full bg-gradient-to-br from-violet-200/80 to-fuchsia-100/50" />

      <div className={`${frame} right-0 top-[18%] h-[50%] w-[42%] rotate-[8deg]`}>
        <img src="/images/stadium.jpg" alt="" className="size-full object-cover" />
        <PhotoLabel icon={TrophyIcon} className="left-3 top-3">
          Sports
        </PhotoLabel>
      </div>
      <div className={`${frame} left-[2%] top-[3%] h-[52%] w-[66%] -rotate-[7deg]`}>
        <img src="/images/hero.jpg" alt="" className="size-full object-cover object-[40%_50%]" />
        <div className="absolute inset-0 bg-violet-600/25 mix-blend-multiply" />
        <PhotoLabel icon={MusicIcon} className="left-4 top-4">
          Concert
        </PhotoLabel>
      </div>
      <div className={`${frame} bottom-[17%] left-[22%] h-[40%] w-[58%] rotate-[4deg]`}>
        <img src="/images/theatre.jpg" alt="" className="size-full object-cover" />
        <PhotoLabel icon={MasksIcon} className="left-4 top-4">
          Theatre
        </PhotoLabel>
      </div>

      {/* Heart badge */}
      <span className="absolute right-[18%] top-[2%] grid size-12 rotate-12 place-items-center rounded-2xl bg-white text-2xl shadow-lg shadow-rose-500/20">
        ❤️
      </span>
      <Sparks className="absolute -left-4 top-[40%] w-9 rotate-180 text-fuchsia-400" />

      {/* Sample ticket */}
      <div className="absolute bottom-[3%] left-[10%] flex w-[82%] -rotate-[4deg] overflow-hidden rounded-2xl shadow-2xl shadow-violet-900/40">
        <div className="flex w-20 shrink-0 flex-col items-center justify-center bg-gradient-to-b from-violet-500 to-violet-700 py-3 text-white">
          <span className="text-xs font-bold tracking-widest text-violet-100">{month}</span>
          <span className="text-3xl font-extrabold leading-none">{day}</span>
        </div>
        <div className="relative flex flex-1 items-center justify-between gap-3 border-l-2 border-dashed border-white/40 bg-gradient-to-r from-violet-700 to-indigo-700 px-4 py-3 text-white">
          <div className="min-w-0">
            <p className="truncate text-lg font-extrabold">Neon Nights Live</p>
            <p className="flex items-center gap-1 truncate text-xs text-violet-100">
              <MapPinIcon className="size-3.5 shrink-0" /> Skyline Arena, Mumbai
            </p>
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-violet-700">
            <ArrowRightIcon className="size-4" />
          </span>
        </div>
      </div>
    </div>
  );
}

/** Compact version of the collage for small screens. */
function PhotoStrip() {
  const img = 'h-24 w-24 rounded-2xl border-4 border-white object-cover shadow-xl shadow-violet-900/15 sm:h-28 sm:w-28';
  return (
    <div className="flex items-center" aria-hidden>
      <img src="/images/hero.jpg" alt="" className={`${img} -rotate-6`} />
      <img src="/images/theatre.jpg" alt="" className={`${img} z-10 -mx-4 -translate-y-2 rotate-3`} />
      <img src="/images/stadium.jpg" alt="" className={`${img} rotate-6`} />
    </div>
  );
}
