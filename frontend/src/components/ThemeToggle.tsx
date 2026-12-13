import { useState } from 'react';
import { flushSync } from 'react-dom';
import { applyTheme, themeStore, type Theme } from '../lib/theme';

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

/**
 * Day/night switch. The track is a sky with drifting clouds by day and
 * twinkling stars by night; the knob is a sun that turns into a crescent moon.
 * Where the browser supports view transitions, the new theme spreads out in a
 * circle from the switch.
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>(() => themeStore.load());
  const dark = theme === 'dark';

  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const next: Theme = dark ? 'light' : 'dark';
    const update = () => {
      flushSync(() => setTheme(next));
      applyTheme(next);
      themeStore.save(next);
    };

    const doc = document as ViewTransitionDocument;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!doc.startViewTransition || reduceMotion) return update();

    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    doc.startViewTransition(update).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    });
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark theme"
      title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={toggle}
      className={`relative h-8 w-[3.75rem] shrink-0 overflow-hidden rounded-full shadow-inner ring-1 transition-colors duration-500 ${
        dark ? 'bg-[linear-gradient(135deg,#1e1b4b,#4c1d95)] ring-[#6d28d9]/40' : 'bg-[linear-gradient(135deg,#7dd3fc,#c4b5fd)] ring-[#a78bfa]/40'
      } ${className}`}
    >
      {/* Stars */}
      {[
        [10, 7, 0],
        [20, 18, 0.6],
        [14, 23, 1.1],
        [27, 9, 1.6],
      ].map(([l, t, delay], i) => (
        <span
          key={i}
          className={`absolute size-[3px] rounded-full bg-[#fff] transition-opacity duration-500 ${dark ? '' : 'opacity-0'}`}
          style={{ left: l, top: t, animation: dark ? `twinkle 2.2s ${delay}s ease-in-out infinite` : undefined }}
          aria-hidden
        />
      ))}

      {/* Clouds */}
      <span
        className={`absolute right-1.5 top-[0.55rem] transition-all duration-500 ${dark ? 'translate-y-4 opacity-0' : 'opacity-100'}`}
        style={{ animation: 'drift 3s ease-in-out infinite alternate' }}
        aria-hidden
      >
        <span className="absolute left-0 top-1.5 h-2 w-5 rounded-full bg-[#fff]/90" />
        <span className="absolute left-1.5 top-0 size-3 rounded-full bg-[#fff]/90" />
      </span>

      {/* Knob: a sun that becomes a moon */}
      <span
        className={`absolute left-1 top-1 grid size-6 place-items-center rounded-full shadow-md transition-all duration-500 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] ${
          dark ? 'translate-x-[1.75rem] rotate-[360deg] bg-[#f5f3ff] shadow-[#c4b5fd]/50' : 'bg-[#fbbf24] shadow-[#f59e0b]/60'
        }`}
        aria-hidden
      >
        {/* Sun rays */}
        <svg viewBox="0 0 24 24" className={`absolute size-9 text-[#fbbf24] transition-all duration-500 ${dark ? 'scale-50 opacity-0' : 'opacity-100'}`}>
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1="12" y1="1" x2="12" y2="3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${i * 45} 12 12)`} />
          ))}
        </svg>
        {/* Moon: a shadow disc slides over the knob, plus two craters */}
        <span
          className={`absolute size-5 rounded-full transition-all duration-500 ${dark ? '-right-0.5 -top-1 bg-[#4c1d95]' : '-right-6 -top-6 bg-transparent'}`}
        />
        <span className={`absolute left-1.5 top-3 size-1 rounded-full bg-[#ddd6fe] transition-opacity duration-500 ${dark ? '' : 'opacity-0'}`} />
        <span className={`absolute left-3 top-4 size-[3px] rounded-full bg-[#ddd6fe] transition-opacity duration-500 ${dark ? '' : 'opacity-0'}`} />
      </span>
    </button>
  );
}
