import type { ComponentType, ReactNode, SVGProps } from 'react';

/** Purple photo banner that opens the admin and bookings pages. */
export function PageBanner({ badge, title, subtitle, action, children }: { badge: ReactNode; title: string; subtitle: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative isolate animate-fade-up overflow-hidden rounded-[2rem] bg-[#1e1036] px-6 py-8 text-white shadow-xl shadow-violet-900/20 sm:px-10 sm:py-10">
      <img src="/images/crowd.jpg" alt="" aria-hidden className="absolute inset-0 -z-10 size-full object-cover object-[50%_65%] opacity-50" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,#2e1065_15%,rgb(76_29_149/0.85)_55%,rgb(124_58_237/0.35))]" aria-hidden />
      <div className="absolute -right-16 -top-24 -z-10 size-72 rounded-full bg-[#d946ef]/30 blur-3xl" aria-hidden />
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#fff]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#ede9fe] ring-1 ring-[#fff]/20 backdrop-blur">
            {badge}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">{title}</h1>
          <p className="mt-2 max-w-xl text-[#ddd6fe]">{subtitle}</p>
          {children}
        </div>
        {action}
      </div>
    </section>
  );
}

export function BannerButton({ onClick, children }: { onClick?: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex shrink-0 items-center gap-2 self-start rounded-2xl bg-[#fff] px-5 py-3.5 font-bold text-[#5b21b6] shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:shadow-xl sm:self-auto"
    >
      {children}
    </button>
  );
}

export function StatTile({
  icon: Icon,
  tone,
  label,
  value,
  hint,
  onClick,
}: {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone: string;
  label: string;
  value: string;
  hint: string;
  onClick?: () => void;
}) {
  const body: ReactNode = (
    <>
      <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${tone}`}>
        <Icon className="size-6" />
      </span>
      <span className="min-w-0 text-left">
        <span className="block text-xs font-semibold text-zinc-500">{label}</span>
        <span className="mt-0.5 block truncate text-xl font-extrabold sm:text-2xl tracking-tight text-zinc-900">{value}</span>
        <span className="block truncate text-xs text-zinc-400">{hint}</span>
      </span>
    </>
  );
  const cls = 'flex w-full animate-fade-up flex-col items-start gap-3 rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-sm shadow-zinc-900/5 sm:flex-row sm:items-center sm:gap-4 sm:p-5';
  return onClick ? (
    <button onClick={onClick} className={`${cls} transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md`}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
}
