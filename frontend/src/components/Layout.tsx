import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-xl px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'}`;

export function Logo({
  tone = 'dark',
  size = 'md',
  className = '',
}: {
  tone?: 'dark' | 'light';
  size?: 'md' | 'lg';
  className?: string;
}) {
  return (
    <Link
      to="/"
      className={`flex items-center gap-2.5 font-extrabold tracking-tight ${size === 'lg' ? 'text-[1.7rem]' : 'text-lg'} ${tone === 'light' ? 'text-zinc-900' : 'text-white'} ${className}`}
    >
      <img src="/favicon.svg" alt="" className={size === 'lg' ? 'size-11' : 'size-8'} />
      <span>
        Ticket<span className={tone === 'light' ? 'text-violet-600' : 'text-gradient'}>Hub</span>
      </span>
    </Link>
  );
}

export function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const links = (
    <>
      <NavLink to="/" end className={navClass} onClick={() => setOpen(false)}>
        Events
      </NavLink>
      <NavLink to="/bookings" className={navClass} onClick={() => setOpen(false)}>
        My bookings
      </NavLink>
      {isAdmin && (
        <NavLink to="/admin" className={navClass} onClick={() => setOpen(false)}>
          Admin
        </NavLink>
      )}
    </>
  );

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">{links}</nav>
          <div className="hidden items-center gap-3 md:flex">
            <div className="text-right leading-tight">
              <p className="text-sm font-semibold text-white">{user?.name}</p>
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">{isAdmin ? 'Administrator' : 'Member'}</p>
            </div>
            <button onClick={logout} className="rounded-xl px-3 py-2 text-sm font-semibold text-zinc-400 hover:bg-white/5 hover:text-white">
              Log out
            </button>
          </div>
          <button
            className="rounded-xl p-2 text-zinc-300 hover:bg-white/5 md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            ☰
          </button>
        </div>
        {open && (
          <nav className="flex flex-col gap-1 border-t border-white/5 px-4 py-3 md:hidden">
            {links}
            <button onClick={logout} className="rounded-xl px-3 py-2 text-left text-sm font-semibold text-zinc-400">
              Log out ({user?.name})
            </button>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-white/5 py-6 text-center text-xs text-zinc-600">
        TicketHub · Built test-first with React, Tailwind, Express &amp; Prisma
      </footer>
    </div>
  );
}
