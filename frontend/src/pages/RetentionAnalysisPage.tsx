import { GitBranch } from 'lucide-react';
import {
  ChartContainer,
  DataTable,
  EmptyDataState,
  ErrorState,
  InfoBanner,
  LoadingState,
  PageHeader,
  StatCard,
  type ColumnDef,
} from '../components/common';
import { useFilters } from '../context/FilterContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { eduImpactApi } from '../services/eduImpactApi';
import type { RetentionAnalysis } from '../types';
import { formatPercent } from '../utils/formatters';

export function RetentionAnalysisPage() {
  const { selectedCountry, selectedYear, mockMode } = useFilters();

  const { data, meta, loading, error, refetch } = useApiQuery(
    () => eduImpactApi.getEducationRetention({ country: selectedCountry, year: selectedYear }),
    [selectedCountry, selectedYear, mockMode]
  );

  if (loading) return <LoadingState message="Checking retention dataset availability..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const columns: ColumnDef<RetentionAnalysis>[] = [
    {
      key: 'countryName',
      header: 'Country',
      sortValue: (r) => r.countryName,
      render: (r) => <span className="font-medium text-slate-900">{r.countryName}</span>,
    },
    {
      key: 'primaryCompletionRate',
      header: 'Primary Completion',
      align: 'right',
      sortValue: (r) => r.primaryCompletionRate,
      render: (r) => formatPercent(r.primaryCompletionRate),
    },
    {
      key: 'lowerSecondaryCompletionRate',
      header: 'Lower-Sec. Completion',
      align: 'right',
      sortValue: (r) => r.lowerSecondaryCompletionRate,
      render: (r) => formatPercent(r.lowerSecondaryCompletionRate),
    },
    {
      key: 'upperSecondaryCompletionRate',
      header: 'Upper-Sec. Completion',
      align: 'right',
      sortValue: (r) => r.upperSecondaryCompletionRate,
      render: (r) => formatPercent(r.upperSecondaryCompletionRate),
    },
    {
      key: 'primaryToSecondaryTransitionRate',
      header: 'Primary → Sec. Transition',
      align: 'right',
      sortValue: (r) => r.primaryToSecondaryTransitionRate,
      render: (r) => formatPercent(r.primaryToSecondaryTransitionRate),
    },
    {
      key: 'dropoutRate',
      header: 'Dropout Rate',
      align: 'right',
      sortValue: (r) => r.dropoutRate,
      render: (r) => formatPercent(r.dropoutRate),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Retention, Completion & Transition Analysis"
        description="Monitor student progression through primary and secondary schooling, transition bottlenecks, and dropout risk."
        dataSourceType={data.datasetAvailable ? (meta?.dataSourceType ?? 'REPORTED') : 'UNAVAILABLE'}
      />

      <InfoBanner tone="info" title="Data Integrity Policy">
        Retention and dropout indicators require cohort-tracking or household completion surveys. EduImpact never fabricates completion rates or infers dropout percentages from out-of-school headcounts.
      </InfoBanner>

      {!data.datasetAvailable ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Primary Completion Rate"
              value="Unavailable"
              subtext="Awaiting supplementary dataset"
              icon={<GitBranch className="h-4 w-4" />}
              tone="neutral"
            />
            <StatCard
              label="Lower-Secondary Completion"
              value="Unavailable"
              subtext="Awaiting supplementary dataset"
              tone="neutral"
            />
            <StatCard
              label="Primary → Sec. Transition"
              value="Unavailable"
              subtext="Awaiting supplementary dataset"
              tone="neutral"
            />
            <StatCard
              label="Annual Dropout Rate"
              value="Unavailable"
              subtext="Awaiting supplementary dataset"
              tone="neutral"
            />
          </div>

          <EmptyDataState
            title="Supplementary Retention Dataset Not Yet Connected"
            description={data.availabilityMessage}
            checklist={data.requiredIndicators}
          />
        </div>
      ) : (
        <ChartContainer title="Country Retention & Transition Indicators">
          <DataTable
            columns={columns}
            data={data.records}
            rowKey={(r) => `${r.iso3}-${r.year}`}
          />
        </ChartContainer>
      )}
    </div>
  );
}
