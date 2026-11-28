import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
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
import type { OutOfSchoolStatistics } from '../types';
import { formatCount, formatPercent } from '../utils/formatters';

export function EducationAccessPage() {
  const { selectedCountry, selectedYear, mockMode } = useFilters();

  const { data, meta, loading, error, refetch } = useApiQuery(
    () => eduImpactApi.getEducationAccess({ country: selectedCountry, year: selectedYear }),
    [selectedCountry, selectedYear, mockMode]
  );

  if (loading) return <LoadingState message="Loading education access statistics..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const validRecords = data.records.filter((r) => r.totalCount !== null);
  const totalOut = validRecords.reduce((s, r) => s + (r.totalCount ?? 0), 0);
  const maleOut = validRecords.reduce((s, r) => s + (r.maleCount ?? 0), 0);
  const femaleOut = validRecords.reduce((s, r) => s + (r.femaleCount ?? 0), 0);

  const topCountries = [...validRecords]
    .sort((a, b) => (b.totalCount ?? 0) - (a.totalCount ?? 0))
    .slice(0, 10);

  const columns: ColumnDef<OutOfSchoolStatistics>[] = [
    {
      key: 'countryName',
      header: 'Country',
      sortValue: (r) => r.countryName,
      render: (r) => (
        <div>
          <span className="font-semibold text-neutral-950">{r.countryName}</span>
          <span className="ml-1.5 font-mono text-xs text-slate-600">{r.iso3}</span>
        </div>
      ),
    },
    {
      key: 'region',
      header: 'Region',
      sortValue: (r) => r.region,
      render: (r) => <span className="text-xs text-neutral-300">{r.region}</span>,
    },
    {
      key: 'totalCount',
      header: 'Total Out-of-School (Count)',
      align: 'right',
      sortValue: (r) => r.totalCount,
      render: (r) => (
        <span className="font-semibold text-neutral-950">{formatCount(r.totalCount)}</span>
      ),
    },
    {
      key: 'femaleCount',
      header: 'Female (Count)',
      align: 'right',
      sortValue: (r) => r.femaleCount,
      render: (r) => formatCount(r.femaleCount),
    },
    {
      key: 'maleCount',
      header: 'Male (Count)',
      align: 'right',
      sortValue: (r) => r.maleCount,
      render: (r) => formatCount(r.maleCount),
    },
    {
      key: 'outOfSchoolRatePercent',
      header: 'Out-of-School Rate (%)',
      align: 'right',
      sortValue: (r) => r.outOfSchoolRatePercent,
      render: (r) =>
        r.schoolAgePopulationDenominator !== null ? (
          <span className="font-semibold text-emerald-800">
            {formatPercent(r.outOfSchoolRatePercent)}
          </span>
        ) : (
          <span className="rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700">
            Denominator Unavailable
          </span>
        ),
    },
    {
      key: 'formalEducationSharePercent',
      header: 'Formal Share (%)',
      align: 'right',
      sortValue: (r) => r.formalEducationSharePercent,
      render: (r) => formatPercent(r.formalEducationSharePercent),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Education Access & Exclusion"
        description="Analyse out-of-school populations across countries and years, disaggregated by gender, while preserving strict distinction between absolute headcounts and denominator-based rates."
        dataSourceType={meta?.dataSourceType ?? 'DEMO_SAMPLE'}
      />

      <InfoBanner tone="info" title="Counts vs. Rates Distinction">
        The out-of-school dataset reports <strong>absolute population counts</strong> (number of children/adolescents), not percentages. Population rates (%) are only computed when a verified school-age population denominator is present in the country record.
      </InfoBanner>

      <MetricStrip
        items={[
          {
            label: 'Total Reported Out-of-School',
            value: validRecords.length > 0 ? formatCount(totalOut, true) : 'Unavailable',
            badge: 'Count',
            subtext: `Across ${validRecords.length} reporting countries (${selectedYear})`,
          },
          {
            label: 'Female Out-of-School',
            value: validRecords.length > 0 ? formatCount(femaleOut, true) : 'Unavailable',
            badge: 'Count',
            subtext:
              totalOut > 0
                ? `${((femaleOut / totalOut) * 100).toFixed(1)}% of reported total`
                : 'No data for current filter',
          },
          {
            label: 'Male Out-of-School',
            value: validRecords.length > 0 ? formatCount(maleOut, true) : 'Unavailable',
            badge: 'Count',
            subtext:
              totalOut > 0
                ? `${((maleOut / totalOut) * 100).toFixed(1)}% of reported total`
                : 'No data for current filter',
          },
          {
            label: 'Countries Missing Data',
            value: String(data.records.length - validRecords.length),
            subtext: `In ${selectedYear} (shown as unavailable)`,
          },
        ]}
      />

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartContainer
          title="Historical Out-of-School Population Trend"
          subtitle="Reported headcounts by gender (2019â€“2023)"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trends} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.09)" />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatCount(v, true)}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [formatCount(Number(value))]}
                  contentStyle={{ backgroundColor: 'rgba(255,255,255,0.97)', borderColor: 'rgba(15,23,42,0.12)', borderRadius: 10, fontSize: 12, color: '#0F172A' }}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: '#E5E5E5' }} />
                <Line
                  type="monotone"
                  dataKey="totalCount"
                  name="Total (Count)"
                  stroke="#0F172A"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#FFFFFF' }}
                />
                <Line
                  type="monotone"
                  dataKey="femaleCount"
                  name="Female (Count)"
                  stroke="#047857"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#2DD4BF' }}
                />
                <Line
                  type="monotone"
                  dataKey="maleCount"
                  name="Male (Count)"
                  stroke="#64748B"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: '#475569' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>

        <ChartContainer
          title="Country Comparison: Gender Disaggregation"
          subtitle={`Male vs. Female out-of-school counts (${selectedYear})`}
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCountries} margin={{ top: 10, right: 16, left: 10, bottom: 15 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.09)" vertical={false} />
                <XAxis dataKey="iso3" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatCount(v, true)}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [formatCount(Number(value))]}
                  contentStyle={{ backgroundColor: 'rgba(255,255,255,0.97)', borderColor: 'rgba(15,23,42,0.12)', borderRadius: 10, fontSize: 12, color: '#0F172A' }}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: '#334155' }} />
                <Bar dataKey="femaleCount" name="Female (Count)" stackId="a" fill="#065F46" />
                <Bar dataKey="maleCount" name="Male (Count)" stackId="a" fill="#0F172A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>
      </div>

      <ChartContainer
        title="Out-of-School Population Share by Gender"
        subtitle={`Aggregate share across reported countries (${selectedYear})`}
      >
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[
                  {
                    name: 'Female Out-of-School',
                    value: data.records.reduce((s, r) => s + (r.femaleCount ?? 0), 0),
                    fill: '#065F46',
                  },
                  {
                    name: 'Male Out-of-School',
                    value: data.records.reduce((s, r) => s + (r.maleCount ?? 0), 0),
                    fill: '#0F172A',
                  },
                ].filter((d) => d.value > 0)}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="48%"
                innerRadius={52}
                outerRadius={84}
                paddingAngle={3}
              >
                <Cell fill="#065F46" />
                <Cell fill="#0F172A" />
              </Pie>
              <Tooltip
                formatter={(value) => [formatCount(Number(value))]}
                contentStyle={{
                  backgroundColor: 'rgba(255,255,255,0.97)',
                  borderColor: 'rgba(15,23,42,0.12)',
                  borderRadius: 10,
                  fontSize: 12,
                  color: '#0F172A',
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12, color: '#334155' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </ChartContainer>

      <ChartContainer
        title="Country-Level Out-of-School Breakdown"
        subtitle="Click column headers to sort. Countries lacking school-age denominators omit calculated rates."
      >
        <DataTable
          columns={columns}
          data={data.records}
          rowKey={(r) => `${r.iso3}-${r.year}`}
          initialSortKey="totalCount"
        />
      </ChartContainer>
    </div>
  );
}


