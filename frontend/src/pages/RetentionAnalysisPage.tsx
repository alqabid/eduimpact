import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChartContainer,
  DataTable,
  ErrorState,
  InfoBanner,
  LoadingState,
  MetricStrip,
  PageHeader,
  type ColumnDef,
} from '../components/common';
import { useFilters } from '../context/FilterContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { eduImpactApi } from '../services/eduImpactApi';
import type { CountryInterventionProfile, RetentionAnalysis } from '../types';
import { formatPercent } from '../utils/formatters';

export function RetentionAnalysisPage() {
  const { selectedCountry, selectedYear, mockMode } = useFilters();

  const { data, meta, loading, error, refetch } = useApiQuery(
    () => eduImpactApi.getEducationRetention({ country: selectedCountry, year: selectedYear }),
    [selectedCountry, selectedYear, mockMode]
  );

  const proxyQuery = useApiQuery(
    () =>
      eduImpactApi.getInterventions({
        country: selectedCountry === 'ALL' ? undefined : selectedCountry,
        year: selectedYear,
      }),
    [selectedCountry, selectedYear, mockMode]
  );

  const proxyRows = useMemo(() => {
    const profiles = proxyQuery.data?.profiles ?? [];
    return profiles
      .filter((p) => p.retentionDropOffPp !== null)
      .sort((a, b) => (b.retentionDropOffPp ?? 0) - (a.retentionDropOffPp ?? 0));
  }, [proxyQuery.data]);

  const topChartRows = useMemo(() => proxyRows.slice(0, 12), [proxyRows]);

  const avgDropOff = useMemo(() => {
    if (!proxyRows.length) return null;
    const sum = proxyRows.reduce((acc, r) => acc + (r.retentionDropOffPp ?? 0), 0);
    return sum / proxyRows.length;
  }, [proxyRows]);

  const severeCount = useMemo(
    () => proxyRows.filter((r) => (r.retentionDropOffPp ?? 0) >= 15).length,
    [proxyRows]
  );

  if (loading) return <LoadingState message="Loading retention & transition analytics..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const cohortColumns: ColumnDef<RetentionAnalysis>[] = [
    {
      key: 'countryName',
      header: 'Country',
      sortValue: (r) => r.countryName,
      render: (r) => <span className="font-semibold text-neutral-950">{r.countryName}</span>,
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

  const proxyColumns: ColumnDef<CountryInterventionProfile>[] = [
    {
      key: 'countryName',
      header: 'Country',
      sortValue: (r) => r.countryName,
      render: (r) => (
        <div>
          <span className="font-semibold text-neutral-950">{r.countryName}</span>
          <span className="ml-1.5 text-xs text-neutral-500">{r.iso3}</span>
        </div>
      ),
    },
    {
      key: 'region',
      header: 'Region',
      sortValue: (r) => r.region,
      render: (r) => <span className="text-xs text-neutral-600">{r.region}</span>,
    },
    {
      key: 'primaryNerAvg',
      header: 'Primary NER (Avg)',
      align: 'right',
      sortValue: (r) => r.primaryNerAvg ?? -1,
      render: (r) => formatPercent(r.primaryNerAvg),
    },
    {
      key: 'secondaryNerAvg',
      header: 'Secondary NER (Avg)',
      align: 'right',
      sortValue: (r) => r.secondaryNerAvg ?? -1,
      render: (r) => formatPercent(r.secondaryNerAvg),
    },
    {
      key: 'retentionDropOffPp',
      header: 'Enrolment Drop-off (Proxy)',
      align: 'right',
      sortValue: (r) => r.retentionDropOffPp ?? -1,
      render: (r) => (
        <span
          className={`font-semibold ${
            (r.retentionDropOffPp ?? 0) >= 15 ? 'text-amber-700' : 'text-neutral-950'
          }`}
        >
          {r.retentionDropOffPp !== null ? `${r.retentionDropOffPp.toFixed(1)} pp` : '—'}
        </span>
      ),
    },
    {
      key: 'matchedInterventionTitle',
      header: 'Recommended Transition Action',
      render: (r) => (
        <span className="text-xs font-medium text-emerald-700">{r.matchedInterventionTitle}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Primary-to-Secondary Retention & Transition"
        description="Identifies where primary school enrolment fails to carry through into secondary schooling so transition support and reusable kits prevent lost educational investment."
        dataSourceType={data.datasetAvailable ? (meta?.dataSourceType ?? 'REPORTED') : 'STATISTICAL_SCORING'}
        badgeText={data.datasetAvailable ? 'Reported Cohort Data' : 'Cross-Sectional Proxy (NER Gap)'}
      />

      {!data.datasetAvailable ? (
        <>
          <InfoBanner tone="warning" title="Transparent Proxy Notice">
            Longitudinal cohort completion and dropout records are not in the base CSVs. Instead of
            withholding retention insights, this view shows the cross-sectional{' '}
            <strong>Primary-to-Secondary Net Enrolment Drop-off (Primary NER − Secondary NER)</strong>{' '}
            computed from your reported gender enrolment dataset.
          </InfoBanner>

          {proxyQuery.loading && <LoadingState message="Calculating enrolment drop-off proxy..." />}
          {proxyQuery.error && <ErrorState message={proxyQuery.error} onRetry={proxyQuery.refetch} />}

          {!proxyQuery.loading && !proxyQuery.error && (
            <>
              <MetricStrip
                items={[
                  {
                    label: 'Countries with Proxy',
                    value: String(proxyRows.length),
                    subtext: 'Both Primary & Secondary NER reported',
                  },
                  {
                    label: 'Mean Enrolment Drop-off',
                    value: avgDropOff !== null ? `${avgDropOff.toFixed(1)} pp` : '—',
                    subtext: 'Primary NER minus Secondary NER',
                    badge: 'Proxy',
                  },
                  {
                    label: 'Severe Retention Leaks',
                    value: String(severeCount),
                    subtext: 'Countries with ≥ 15 pp drop-off',
                    badge: '≥ 15 pp',
                  },
                  {
                    label: 'Cohort Completion Feed',
                    value: 'Not Ingested',
                    subtext: 'Shown transparently as proxy only',
                  },
                ]}
              />

              <ChartContainer
                title="Largest Primary-to-Secondary Enrolment Drop-offs (Percentage Points)"
                subtitle="Where primary enrolment is strong but secondary participation falls sharply."
              >
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={topChartRows}
                      margin={{ top: 12, right: 16, bottom: 28, left: 0 }}
                    >
                      <CartesianGrid stroke="rgba(15,23,42,0.08)" vertical={false} />
                      <XAxis
                        dataKey="iso3"
                        tick={{ fill: '#475569', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: '#64748b', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        unit=" pp"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(255,255,255,0.96)',
                          border: '1px solid rgba(15,23,42,0.1)',
                          borderRadius: '12px',
                          color: '#0f172a',
                          fontSize: '12px',
                        }}
                      />
                      <Bar
                        dataKey="retentionDropOffPp"
                        name="Drop-off Proxy (pp)"
                        fill="#f59e0b"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartContainer>

              <DataTable
                columns={proxyColumns}
                data={proxyRows}
                rowKey={(r) => r.iso3}
                initialSortKey="retentionDropOffPp"
                initialSortDir="desc"
              />
            </>
          )}
        </>
      ) : (
        <DataTable
          columns={cohortColumns}
          data={data.records}
          rowKey={(r) => r.iso3}
        />
      )}
    </div>
  );
}
