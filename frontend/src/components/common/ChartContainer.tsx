import React from 'react';

interface ChartContainerProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  footerNote?: string;
  children: React.ReactNode;
  className?: string;
}

export function ChartContainer({
  title,
  subtitle,
  rightSlot,
  footerNote,
  children,
  className = '',
}: ChartContainerProps) {
  return (
    <section className={`bento-card flex flex-col p-5 sm:p-6 ${className}`}>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-bold tracking-tight text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-neutral-300">{subtitle}</p>
          )}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>

      {/* Unified Dark Smoked-Glass Chart Stage (no jarring white box) */}
      <div className="flex-1 rounded-2xl border border-white/10 bg-black/25 p-3">
        {children}
      </div>

      {footerNote && (
        <div className="mt-4 border-t border-white/10 pt-3 text-xs text-neutral-300">
          {footerNote}
        </div>
      )}
    </section>
  );
}
