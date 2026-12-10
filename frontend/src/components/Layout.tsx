import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type SVGProps,
} from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { ThemeToggle } from "./ThemeToggle";
import {
  CalendarIcon,
  ChevronDownIcon,
  LogoutIcon,
  MenuIcon,
  ShieldIcon,
  TicketIcon,
  XIcon,
} from "./icons";

export function Logo({
  tone = "light",
  size = "md",
  className = "",
}: {
  tone?: "dark" | "light";
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <Link
      to="/"
      className={`flex items-center gap-2.5 font-extrabold tracking-tight ${size === "lg" ? "text-[1.7rem]" : "text-xl"} ${tone === "light" ? "text-zinc-900" : "text-white"} ${className}`}
    >
      <img
        src="/favicon.svg"
        alt=""
        className={size === "lg" ? "size-11" : "size-9"}
      />
      <span>
        Ticket<span className="text-violet-600">Hub</span>
      </span>
    </Link>
  );
}

type NavItem = {
  to: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  end?: boolean;
};

export function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const items: NavItem[] = [
    { to: "/", label: "Events", icon: CalendarIcon, end: true },
    { to: "/bookings", label: "My bookings", icon: TicketIcon },
    ...(isAdmin ? [{ to: "/admin", label: "Admin", icon: ShieldIcon }] : []),
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-[15px] font-semibold transition ${
      isActive
        ? "bg-violet-50 text-violet-700"
        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
    }`;

  return (
    <div className="flex flex-1 flex-col overflow-x-clip">
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {items.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={linkClass}>
                <Icon className="size-5" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="hidden md:block">
              {user && (
                <UserMenu
                  name={user.name}
                  email={user.email}
                  isAdmin={isAdmin}
                  onLogout={logout}
                />
              )}
            </div>

            <button
              className="rounded-xl p-2 text-zinc-700 hover:bg-zinc-100 md:hidden"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? (
                <XIcon className="size-6" />
              ) : (
                <MenuIcon className="size-6" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            className="flex animate-fade-up flex-col gap-1 border-t border-zinc-100 bg-white px-4 py-3 md:hidden"
            aria-label="Main"
          >
            {items.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={linkClass}>
                <Icon className="size-5" />
                {label}
              </NavLink>
            ))}
            <button
              onClick={logout}
              className="flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-left text-[15px] font-semibold text-zinc-600 hover:bg-zinc-100"
            >
              <LogoutIcon className="size-5" />
              Log out ({user?.name})
            </button>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-zinc-200/80 bg-white py-6 text-center text-xs text-zinc-500">
        TicketHub · Built test-first with React, Tailwind, Express &amp; Prisma
      </footer>
    </div>
  );
}

function UserMenu({
  name,
  email,
  isAdmin,
  onLogout,
}: {
  name: string;
  email: string;
  isAdmin: boolean;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) =>
      !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-3 rounded-2xl py-1.5 pl-1.5 pr-3 transition hover:bg-zinc-100"
      >
        <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-violet-700 text-base font-bold text-white">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="text-left leading-tight">
          <span className="block text-sm font-bold text-zinc-900">{name}</span>
          <span className="block text-xs text-zinc-500">
            {isAdmin ? "Administrator" : "Member"}
          </span>
        </span>
        <ChevronDownIcon
          className={`size-4 text-zinc-500 transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 animate-pop overflow-hidden rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl shadow-zinc-900/10"
        >
          <div className="px-3 py-2.5">
            <p className="text-sm font-bold text-zinc-900">{name}</p>
            <p className="truncate text-xs text-zinc-500">{email}</p>
          </div>
          <div className="my-1 h-px bg-zinc-100" />
          <button
            role="menuitem"
            onClick={onLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-100"
          >
            <LogoutIcon className="size-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
