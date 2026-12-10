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
    <div className="grid min-h-full lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-violet-700 via-fuchsia-700 to-rose-600 p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-3xl" aria-hidden />
        <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-amber-300/20 blur-3xl" aria-hidden />
        <Logo />
        <div className="relative">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/70">Concerts · Conferences · Sports · Theatre</p>
          <h1 className="mt-4 text-5xl font-extrabold leading-tight text-white">
            Your next great night out is one tap away.
          </h1>
          <p className="mt-4 max-w-md text-lg text-white/80">
            Discover live events, grab seats before they sell out, and manage every booking in one place.
          </p>
        </div>
        <div className="relative flex gap-8 text-white">
          {[['Live seat counts', 'No overselling, ever'], ['Instant booking', 'Confirmed in a click'], ['Free cancellation', 'Until the doors open']].map(([t, s]) => (
            <div key={t}>
              <p className="font-bold">{t}</p>
              <p className="text-sm text-white/70">{s}</p>
            </div>
          ))}
        </div>
      </aside>

      <section className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h2 className="text-3xl font-extrabold text-white">{isLogin ? 'Welcome back' : 'Create your account'}</h2>
          <p className="mt-2 text-sm text-slate-400">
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

          <p className="mt-6 text-center text-sm text-slate-400">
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
