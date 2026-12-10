import { useState, type ComponentType, type InputHTMLAttributes, type SVGProps } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import {
  BoltIcon,
  CalendarCheckIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  TicketIcon,
  UserIcon,
} from '../components/icons';
import { Logo } from '../components/Layout';
import { Spinner } from '../components/ui';

/** Login and registration share one light, editorial layout; `mode` decides which form is shown. */
export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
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
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      const from = (location.state as { from?: string } | null)?.from ?? '/';
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setSubmitting(false);
    }
  }

  return (
    <div className="surface-light relative flex flex-1 overflow-hidden bg-white text-zinc-900">
      {/* Soft background washes */}
      <div className="pointer-events-none absolute -left-40 -top-40 size-[36rem] rounded-full bg-violet-100/70 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-48 right-[-10rem] size-[34rem] rounded-full bg-indigo-50 blur-3xl" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-[90rem] items-center gap-10 px-5 py-8 sm:px-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-14 lg:py-10 xl:grid-cols-[minmax(0,1fr)_28rem]">
        {/* Pitch + collage; the feature row runs under both on wide screens, as in a magazine spread */}
        <section className="hidden animate-fade-up items-center gap-x-6 lg:grid xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div>
            <Logo tone="light" size="lg" />
            <span className="mt-10 inline-flex w-fit items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-700 shadow-sm">
              <span className="size-2 rounded-full bg-emerald-500 shadow-[0_0_0_3px] shadow-emerald-500/20" />
              Live seat availability
            </span>
            <h1 className="mt-7 text-5xl font-extrabold leading-[1.04] tracking-tight text-zinc-950 xl:text-[3.7rem]">
              Your next great night out is one{' '}
              <span className="bg-gradient-to-r from-violet-600 via-violet-500 to-fuchsia-400 bg-clip-text text-transparent">
                tap away.
              </span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-zinc-600">
              Concerts, conferences, sports and theatre. Grab seats before they sell out and manage every booking in one place.
            </p>
          </div>

          <Collage />

          <ul className="mt-12 grid max-w-2xl grid-cols-3 gap-8 xl:col-span-2 xl:mt-4">
            <Feature icon={TicketIcon} title="No overselling" body="Seats are locked atomically" />
            <Feature icon={BoltIcon} title="Instant booking" body="Confirmed in one click" />
            <Feature icon={CalendarCheckIcon} title="Free cancellation" body="Until the doors open" />
          </ul>
        </section>

        {/* Form card */}
        <section className="mx-auto w-full max-w-md animate-fade-up lg:max-w-none">
          <div className="mb-8 flex flex-col items-center gap-6 lg:hidden">
            <Logo tone="light" />
            <PhotoStrip />
          </div>
          <div className="rounded-[1.75rem] border border-zinc-200/80 bg-white/90 p-7 shadow-[0_24px_60px_-20px_rgba(76,29,149,0.18)] backdrop-blur sm:p-10">
            <h2 className="text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
              {isLogin ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="mt-2 text-zinc-500">
              {isLogin ? 'Log in to book and manage your tickets.' : 'Start booking in less than a minute.'}
            </p>

            <form onSubmit={submit} className="mt-8 space-y-5">
              {!isLogin && (
                <AuthField
                  label="Full name"
                  icon={UserIcon}
                  value={form.name}
                  onChange={update('name')}
                  required
                  autoComplete="name"
                  placeholder="Ada Lovelace"
                />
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

              {error && (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 py-4 text-base font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-700 focus-visible:outline-violet-600 disabled:opacity-60"
              >
                {submitting && <Spinner className="size-5" />}
                {isLogin ? 'Log in' : 'Create account'}
              </button>
            </form>

            <p className="mt-7 text-center text-zinc-500">
              {isLogin ? 'New here? ' : 'Already have an account? '}
              <Link to={isLogin ? '/register' : '/login'} className="font-semibold text-violet-600 hover:text-violet-700">
                {isLogin ? 'Create an account' : 'Log in'}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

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
      <span className="grid size-12 place-items-center rounded-2xl bg-violet-50 text-violet-600 ring-1 ring-violet-100">
        <Icon className="size-6" />
      </span>
      <p className="mt-4 font-bold text-zinc-900">{title}</p>
      <p className="mt-1 text-sm text-zinc-500">{body}</p>
    </li>
  );
}

/** Compact version of the collage for small screens. */
function PhotoStrip() {
  const img = 'h-24 w-24 rounded-2xl border-4 border-white object-cover shadow-xl shadow-violet-900/15 sm:h-28 sm:w-28';
  return (
    <div className="flex items-center" aria-hidden>
      <img src="/images/concert.jpg" alt="" className={`${img} -rotate-6`} />
      <img src="/images/theatre.jpg" alt="" className={`${img} z-10 -mx-4 -translate-y-2 rotate-3`} />
      <img src="/images/stadium.jpg" alt="" className={`${img} rotate-6`} />
    </div>
  );
}

/** Three tilted event photos over a soft violet blob. Decorative, so hidden from screen readers. */
function Collage() {
  const photo = 'absolute overflow-hidden rounded-[1.75rem] border-[5px] border-white object-cover shadow-2xl shadow-violet-900/20';
  return (
    <div className="relative mx-auto hidden aspect-[4/5] w-full max-w-md xl:block" aria-hidden>
      <div className="absolute left-[8%] top-[22%] size-[80%] rounded-full bg-gradient-to-br from-violet-200/80 to-indigo-100/60 blur-[2px]" />
      <svg className="absolute right-[18%] top-[1%] w-12 text-violet-500" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
        <path d="M10 6 6 16M24 14l-12 8M30 26H16" />
      </svg>

      <img src="/images/stadium.jpg" alt="" className={`${photo} right-0 top-[24%] h-[46%] w-[42%] rotate-[8deg]`} />
      <img src="/images/concert.jpg" alt="" className={`${photo} left-0 top-[8%] h-[52%] w-[66%] -rotate-[8deg] object-[60%_50%]`} />
      <img src="/images/theatre.jpg" alt="" className={`${photo} bottom-[4%] left-[22%] h-[42%] w-[56%] rotate-[5deg]`} />
    </div>
  );
}
