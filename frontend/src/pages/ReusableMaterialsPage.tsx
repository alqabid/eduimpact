import { ArrowRight, CheckCircle2, Recycle } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ChartContainer,
  ErrorState,
  InfoBanner,
  LoadingState,
  PageHeader,
  StatCard,
} from '../components/common';
import { useFilters } from '../context/FilterContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { eduImpactApi } from '../services/eduImpactApi';
import { formatCount, formatCurrencyUsd, formatKg } from '../utils/formatters';

export function ReusableMaterialsPage() {
  const { selectedCountry, mockMode } = useFilters();

  const { data, loading, error, refetch } = useApiQuery(
    () => eduImpactApi.getResources({ country: selectedCountry }),
    [selectedCountry, mockMode]
  );

  if (loading) return <LoadingState message="Loading reusable learning materials catalog..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const totalSavings = data.opportunities.reduce((s, o) => s + o.estimatedCostSavingsUsd, 0);
  const totalPaperSaved = data.opportunities.reduce((s, o) => s + o.estimatedPaperWasteSavedKg, 0);
  const totalTransferable = data.opportunities.reduce((s, o) => s + o.recommendedTransferUnits, 0);

  return (
    <div>
      <PageHeader
        title="Reusable Learning Materials (SDG 12.5)"
        description="Track condition-verified textbooks, STEM kits, and sustainability workbooks eligible for multi-cohort reuse and inter-school circular transfer."
        dataSourceType="SIMULATED_DEMO"
        actions={
          <Link
            to="/sustainability/resources"
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-800"
          >
            Open Allocation Simulator <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <InfoBanner tone="teal" title="Simulated Demonstration Data">
        Material condition ratings and transfer matches are simulated to demonstrate circular educational procurement under SDG 12.
      </InfoBanner>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Transferable Reusable Units"
          value={formatCount(totalTransferable)}
          subtext="Matched between surplus and shortage schools"
          icon={<Recycle className="h-4 w-4" />}
          tone="teal"
        />
        <StatCard
          label="Avoided Procurement Cost"
          value={formatCurrencyUsd(totalSavings)}
          subtext="Estimated budget preserved via reuse"
          tone="positive"
        />
        <StatCard
          label="Paper & Material Waste Saved"
          value={formatKg(totalPaperSaved)}
          subtext="Diverted from premature disposal"
          tone="navy"
        />
      </div>

      <ChartContainer
        title="Verified Redistribution Matches"
        subtitle="Prioritized pairs where surplus reusable materials directly offset school shortages"
      >
        <div className="space-y-3">
          {data.opportunities.map((opp) => (
            <div
              key={opp.id}
              className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-teal-100 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
                    {opp.materialType}
                  </span>
                  <span className="text-xs text-slate-500">{opp.distanceKm} km route</span>
                </div>
                <p className="text-sm font-medium text-slate-900">
                  {opp.sourceSchoolName} <span className="text-teal-700">→</span>{' '}
                  {opp.targetSchoolName}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-800">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
                  {opp.recommendedTransferUnits} units
                </span>
                <span className="font-semibold text-emerald-700">
                  {formatCurrencyUsd(opp.estimatedCostSavingsUsd)} saved
                </span>
                <span className="text-slate-600">
                  {formatKg(opp.estimatedPaperWasteSavedKg)} waste avoided
                </span>
              </div>
            </div>
          ))}
        </div>
      </ChartContainer>
    </div>
  );
}
