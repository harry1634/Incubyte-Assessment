import type { ComponentType, ReactNode, SVGProps } from 'react';

export function PageHeader({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="flex animate-fade-up flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-sm font-bold uppercase tracking-wider text-violet-600">{eyebrow}</p>
        <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-zinc-950">{title}</h1>
        {subtitle && <p className="mt-2 max-w-xl text-zinc-500">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function StatCard({ icon: Icon, label, value }: { icon: ComponentType<SVGProps<SVGSVGElement>>; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-sm shadow-zinc-900/5 sm:p-5">
      <span className="hidden size-12 shrink-0 place-items-center rounded-2xl bg-violet-50 text-violet-600 sm:grid">
        <Icon className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-zinc-500">{label}</p>
        <p className="mt-0.5 truncate text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl">{value}</p>
      </div>
    </div>
  );
}
