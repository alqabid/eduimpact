import React from 'react';
import type { DataSourceType } from '../../types';

interface PageHeaderProps {
  title: string;
  description: string;
  dataSourceType?: DataSourceType;
  badgeText?: string;
  actions?: React.ReactNode;
}

const BADGE_STYLES: Record<DataSourceType, string> = {
  REPORTED: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  DEMO_SAMPLE: 'border-amber-300 bg-amber-50 text-amber-900',
  SIMULATED_DEMO: 'border-teal-300 bg-teal-50 text-teal-900',
  MODEL_FORECAST: 'border-sky-300 bg-sky-50 text-sky-900',
  STATISTICAL_SCORING: 'border-neutral-300 bg-neutral-100 text-neutral-800',
  UNAVAILABLE: 'border-neutral-300 bg-neutral-100 text-neutral-700',
};

const DEFAULT_LABELS: Record<DataSourceType, string> = {
  REPORTED: 'Reported Dataset',
  DEMO_SAMPLE: 'Demonstration Sample',
  SIMULATED_DEMO: 'Simulated Inventory',
  MODEL_FORECAST: 'Model Forecast (Estimate)',
  STATISTICAL_SCORING: 'Statistical Vulnerability Index',
  UNAVAILABLE: 'Awaiting Supplementary Feed',
};

export function PageHeader({
  title,
  description,
  dataSourceType = 'DEMO_SAMPLE',
  badgeText,
  actions,
}: PageHeaderProps) {
  return (
    <div className="animate-fade-up mb-5 flex flex-col gap-3 rounded-2xl border border-white/70 bg-white/75 px-5 py-4 shadow-sm backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-bold tracking-tight text-neutral-950 sm:text-2xl">
            {title}
          </h1>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${BADGE_STYLES[dataSourceType]}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {badgeText ?? DEFAULT_LABELS[dataSourceType]}
          </span>
        </div>
        <p className="max-w-3xl text-xs leading-relaxed text-neutral-600 sm:text-sm">
          {description}
        </p>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
