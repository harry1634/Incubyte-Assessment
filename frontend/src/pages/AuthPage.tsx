import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Logo } from '../components/Layout';
import { Alert, Button, Field } from '../components/ui';

/** Login and registration share one layout; `mode` decides which form is shown. */
export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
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
    <div className="grid flex-1 lg:grid-cols-[1.1fr_1fr]">
      <Showcase />

      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h2 className="text-3xl font-extrabold text-white">{isLogin ? 'Welcome back' : 'Create your account'}</h2>
          <p className="mt-2 text-sm text-zinc-400">
            {isLogin ? 'Log in to book and manage your tickets.' : 'It takes less than a minute.'}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4" noValidate={false}>
            {!isLogin && <Field label="Full name" value={form.name} onChange={update('name')} required autoComplete="name" />}
            <Field label="Email" type="email" value={form.email} onChange={update('email')} required autoComplete="email" />
            <Field
              label="Password"
              type="password"
              value={form.password}
              onChange={update('password')}
              required
              minLength={isLogin ? undefined : 8}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              hint={isLogin ? undefined : 'At least 8 characters'}
            />
            {error && <Alert>{error}</Alert>}
            <Button type="submit" loading={submitting} className="w-full py-3">
              {isLogin ? 'Log in' : 'Create account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-400">
            {isLogin ? 'New here? ' : 'Already have an account? '}
            <Link to={isLogin ? '/register' : '/login'} className="font-semibold text-violet-300 hover:text-violet-200">
              {isLogin ? 'Create an account' : 'Log in'}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

/** The left-hand brand panel: an aurora backdrop, the pitch, and a sample ticket. */
function Showcase() {
  return (
    <aside className="relative m-3 hidden overflow-hidden rounded-[2rem] border border-white/10 bg-ink-900 p-12 lg:flex lg:flex-col lg:justify-between xl:p-16">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black_20%,transparent_70%)]" aria-hidden />
      <div className="absolute -left-32 -top-40 size-[34rem] rounded-full bg-violet-600/25 blur-[110px]" aria-hidden />
      <div className="absolute -bottom-40 right-[-6rem] size-[30rem] rounded-full bg-indigo-500/20 blur-[110px]" aria-hidden />
      <div className="absolute bottom-24 left-1/3 size-64 rounded-full bg-amber-400/10 blur-[90px]" aria-hidden />

      <div className="relative">
        <Logo />
      </div>

      <div className="relative">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
          <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400" />
          Live seat availability
        </span>
        <h1 className="mt-6 max-w-lg text-5xl font-extrabold leading-[1.05] tracking-tight text-white xl:text-6xl">
          Your next great night out is <span className="text-gradient">one tap away.</span>
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-zinc-400">
          Concerts, conferences, sports and theatre. Grab seats before they sell out and manage every booking in one place.
        </p>

        <SampleTicket />
      </div>

      <dl className="relative grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-6">
        {[
          ['No overselling', 'Seats are locked atomically'],
          ['Instant booking', 'Confirmed in one click'],
          ['Free cancellation', 'Until the doors open'],
        ].map(([title, sub]) => (
          <div key={title}>
            <dt className="text-sm font-semibold text-white">{title}</dt>
            <dd className="mt-0.5 text-xs text-zinc-500">{sub}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

function SampleTicket() {
  return (
    <div className="mt-10 flex max-w-md rotate-[-2deg] overflow-hidden rounded-2xl border border-white/10 bg-ink-800/90 shadow-2xl shadow-black/50 backdrop-blur" aria-hidden>
      <div className="flex w-20 flex-col items-center justify-center bg-gradient-to-b from-violet-500 to-violet-800 py-4 text-white">
        <span className="text-[10px] font-semibold tracking-widest opacity-80">SAT</span>
        <span className="text-3xl font-extrabold leading-none">14</span>
        <span className="text-[10px] font-semibold tracking-widest opacity-80">DEC</span>
      </div>
      <div className="ticket-notch flex flex-1 items-center justify-between gap-4 border-l-2 border-dashed border-ink-950/70 px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">Concert</p>
          <p className="font-bold text-white">Neon Nights Live</p>
          <p className="text-xs text-zinc-500">Skyline Arena · 8:00 pm</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-zinc-500">2 tickets</p>
          <p className="font-extrabold text-amber-200">₹2,998</p>
        </div>
      </div>
    </div>
  );
}
