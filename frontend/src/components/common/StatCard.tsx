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
  navy: 'bg-white/10 text-white',
  teal: 'bg-teal-500/20 text-teal-300',
  positive: 'bg-emerald-500/20 text-emerald-300',
  warning: 'bg-amber-500/20 text-amber-300',
  negative: 'bg-rose-500/20 text-rose-300',
  neutral: 'bg-white/10 text-neutral-300',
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
    <div className="bento-card group flex flex-col justify-between p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold text-neutral-300">
          {label}
        </span>
        {icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 transition-transform duration-200 group-hover:scale-105 ${TONE_ACCENT[tone]}`}
          >
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="tabular-nums text-2xl font-bold tracking-tight text-white">
          {value}
        </span>
        {badge && (
          <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-teal-200">
            {badge}
          </span>
        )}
      </div>

      {subtext && (
        <p className="mt-2 text-xs leading-relaxed text-neutral-400">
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
    <div className="bento-card mb-6 grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-neutral-300">
              {item.label}
            </span>
            {item.badge && (
              <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-teal-200">
                {item.badge}
              </span>
            )}
          </div>
          <p className="tabular-nums mt-2.5 text-2xl font-bold tracking-tight text-white">
            {item.value}
          </p>
          {item.subtext && (
            <p className="mt-1.5 text-xs text-neutral-400">{item.subtext}</p>
          )}
        </div>
      ))}
    </div>
  );
}
