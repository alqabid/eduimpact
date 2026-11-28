import React from 'react';

interface StatCardProps {
  label: string;
  value: string;
  subtext?: string;
  icon?: React.ReactNode;
  tone?: 'navy' | 'teal' | 'positive' | 'warning' | 'negative' | 'neutral';
  badge?: string;
}

const TONE_ACCENT: Record<NonNullable<StatCardProps['tone']>, string> = {
  navy: 'bg-neutral-100 text-neutral-900 border-neutral-200',
  teal: 'bg-teal-50 text-teal-700 border-teal-200/80',
  positive: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  warning: 'bg-amber-50 text-amber-700 border-amber-200/80',
  negative: 'bg-rose-50 text-rose-700 border-rose-200/80',
  neutral: 'bg-neutral-100 text-neutral-700 border-neutral-200',
};

export function StatCard({
  label,
  value,
  subtext,
  icon,
  tone = 'navy',
  badge,
}: StatCardProps) {
  return (
    <div className="bento-card animate-fade-up group flex flex-col justify-between p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold text-neutral-500">
          {label}
        </span>
        {icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105 ${TONE_ACCENT[tone]}`}
          >
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="tabular-nums text-2xl font-bold tracking-tight text-neutral-950">
          {value}
        </span>
        {badge && (
          <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-slate-700 uppercase">
            {badge}
          </span>
        )}
      </div>

      {subtext && (
        <p className="mt-2 text-xs leading-relaxed text-neutral-500">
          {subtext}
        </p>
      )}
    </div>
  );
}

export interface MetricStripItem {
  label: string;
  value: string;
  subtext?: string;
  badge?: string;
}

/**
 * Unified single-card horizontal KPI strip that replaces 3–4 separate stat cards
 * to reduce visual card clutter.
 */
export function MetricStrip({ items }: { items: MetricStripItem[] }) {
  return (
    <div className="bento-card animate-fade-up mb-6 grid grid-cols-1 divide-y divide-neutral-200/70 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-neutral-500">
              {item.label}
            </span>
            {item.badge && (
              <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-slate-700 uppercase">
                {item.badge}
              </span>
            )}
          </div>
          <p className="tabular-nums mt-2.5 text-2xl font-bold tracking-tight text-neutral-950">
            {item.value}
          </p>
          {item.subtext && (
            <p className="mt-1.5 text-xs text-neutral-500">{item.subtext}</p>
          )}
        </div>
      ))}
    </div>
  );
}
