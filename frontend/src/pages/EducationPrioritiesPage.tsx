import { AlertTriangle, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ErrorState,
  InfoBanner,
  LoadingState,
  PageHeader,
} from '../components/common';
import { useFilters } from '../context/FilterContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { eduImpactApi } from '../services/eduImpactApi';

const CATEGORIES = [
  'ALL',
  'Education access',
  'Gender equality',
  'Learning quality',
  'Education retention',
  'Resource efficiency',
  'Sustainability education',
];

export function EducationPrioritiesPage() {
  const { selectedCountry, mockMode } = useFilters();
  const [category, setCategory] = useState<string>('ALL');

  const { data, meta, loading, error, refetch } = useApiQuery(
    () => eduImpactApi.getRecommendations({ country: selectedCountry, category }),
    [selectedCountry, category, mockMode]
  );

  if (loading) return <LoadingState message="Loading education priority assessments..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  return (
    <div>
      <PageHeader
        title="Education Priorities"
        description="Identify countries and regions requiring targeted educational interventions based on multi-indicator evidence."
        dataSourceType={meta?.dataSourceType ?? 'DEMO_SAMPLE'}
        actions={
          <Link
            to="/intelligence/recommendations"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2442] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#173561]"
          >
            View Policy Recommendations <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {meta?.isMock && (
        <InfoBanner tone="warning" title="Demonstration Priorities">
          Priority classifications shown here are generated from demonstration sample data. Live backend deployment computes priorities dynamically from ingested datasets.
        </InfoBanner>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              category === cat
                ? 'border-[#0f2442] bg-[#0f2442] text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {cat === 'ALL' ? 'All Domains' : cat}
          </button>
        ))}
      </div>

      {data.priorities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No priority flags match the selected country and domain filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {data.priorities.map((p) => (
            <article
              key={p.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                      {p.countryName} ({p.iso3}) · {p.region}
                    </span>
                    <h2 className="mt-1 text-base font-semibold text-slate-900">
                      {p.challengeTitle}
                    </h2>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      p.priorityLevel === 'Critical'
                        ? 'bg-rose-100 text-rose-800'
                        : p.priorityLevel === 'High'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-sky-100 text-sky-800'
                    }`}
                  >
                    <AlertTriangle className="h-3 w-3" />
                    {p.priorityLevel}
                  </span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {p.evidenceNote}
                </p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Supporting Statistics ({p.category})
                </p>
                <div className="flex flex-wrap gap-2">
                  {p.supportingMetrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs"
                    >
                      <span className="text-slate-500">{m.label}: </span>
                      <span className="tabular-nums font-semibold text-slate-900">
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
