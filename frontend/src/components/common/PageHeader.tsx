import React from 'react';
import type { DataSourceType } from '../../types';

interface PageHeaderProps {
  title: string;
  description: string;
  dataSourceType?: DataSourceType;
  badgeText?: string;
  actions?: React.ReactNode;
}

const DEFAULT_LABELS: Record<DataSourceType, string> = {
  REPORTED: 'Reported Dataset',
  DEMO_SAMPLE: 'Demonstration Sample',
  SIMULATED_DEMO: 'Simulated Inventory',
  MODEL_FORECAST: 'Model Forecast (Estimate)',
  STATISTICAL_SCORING: 'Efficiency & Climate Scoring',
  UNAVAILABLE: 'Supplementary Feed Notice',
};

export function PageHeader({
  title,
  description,
  dataSourceType = 'REPORTED',
  badgeText,
  actions,
}: PageHeaderProps) {
  return (
    <header className="animate-fade-up mb-7 flex flex-col gap-4 border-b border-slate-200/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
          {badgeText ?? DEFAULT_LABELS[dataSourceType]}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          {title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          {description}
        </p>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
