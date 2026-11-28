import { AlertCircle, Database, Info, RefreshCw } from 'lucide-react';
import React from 'react';

export function LoadingState({ message = 'Loading education intelligence...' }: { message?: string }) {
  return (
    <div className="bento-card flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-teal-300" />
      <p className="mt-4 text-xs font-semibold text-neutral-300">{message}</p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="bento-card flex flex-col items-center justify-center border-rose-400/30 px-6 py-12 text-center">
      <AlertCircle className="h-9 w-9 text-rose-400" />
      <h3 className="mt-3 text-base font-bold text-white">
        Unable to Load Data
      </h3>
      <p className="mt-1 max-w-md text-sm text-neutral-300">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-bold text-neutral-950 transition-colors hover:bg-neutral-200"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Request
        </button>
      )}
    </div>
  );
}

export function EmptyDataState({
  title,
  description,
  checklist,
}: {
  title: string;
  description: string;
  checklist?: string[];
}) {
  return (
    <div className="bento-card p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-teal-300">
        <Database className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-neutral-300">
        {description}
      </p>
      {checklist && checklist.length > 0 && (
        <div className="mx-auto mt-5 max-w-lg rounded-2xl border border-white/15 bg-black/35 p-4 text-left">
          <p className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
            Required Indicators for Integration
          </p>
          <ul className="mt-2.5 space-y-1.5 text-sm text-neutral-200">
            {checklist.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-300" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function InfoBanner({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'warning' | 'teal';
  title: string;
  children: React.ReactNode;
}) {
  const accent =
    tone === 'warning'
      ? 'border-l-amber-500 text-amber-700'
      : tone === 'teal'
        ? 'border-l-teal-600 text-teal-700'
        : 'border-l-neutral-800 text-neutral-800';

  return (
    <div
      className={`mb-5 flex items-start gap-2.5 rounded-xl border border-white/70 border-l-4 bg-white/70 px-4 py-2.5 text-xs shadow-2xs backdrop-blur-md ${accent}`}
    >
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <div className="leading-relaxed text-neutral-700">
        <span className="font-semibold text-neutral-950">{title}: </span>
        <span>{children}</span>
      </div>
    </div>
  );
}
