import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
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
import type { LearningAnalysis } from '../types';
import { formatPercent, formatRatio, formatYears } from '../utils/formatters';

export function LearningQualityPage() {
  const { selectedCountry, selectedYear, mockMode } = useFilters();

  const { data, meta, loading, error, refetch } = useApiQuery(
    () => eduImpactApi.getEducationLearning({ country: selectedCountry, year: selectedYear }),
    [selectedCountry, selectedYear, mockMode]
  );

  if (loading) return <LoadingState message="Loading learning quality metrics..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const valid = data.records.filter((r) => r.lays !== null);
  const avgLays =
    valid.length > 0
      ? valid.reduce((s, r) => s + (r.lays ?? 0), 0) / valid.length
      : null;

  const sortedByLays = [...valid].sort((a, b) => (b.lays ?? 0) - (a.lays ?? 0));
  const highest = sortedByLays[0];
  const lowest = sortedByLays[sortedByLays.length - 1];

  const scatterData = valid
    .filter((r) => r.primaryNetEnrolmentPercent !== null)
    .map((r) => ({
      name: r.countryName,
      iso3: r.iso3,
      enrolment: r.primaryNetEnrolmentPercent as number,
      lays: r.lays as number,
    }));

  const columns: ColumnDef<LearningAnalysis>[] = [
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
      key: 'lays',
      header: 'LAYS (Years)',
      align: 'right',
      sortValue: (r) => r.lays,
      render: (r) => (
        <span className="font-semibold text-emerald-800">{formatYears(r.lays)}</span>
      ),
    },
    {
      key: 'expectedYears',
      header: 'Expected Schooling',
      align: 'right',
      sortValue: (r) => r.expectedYearsOfSchooling,
      render: (r) => formatYears(r.expectedYearsOfSchooling),
    },
    {
      key: 'qualityRatio',
      header: 'Learning Quality Ratio',
      align: 'right',
      sortValue: (r) => r.learningQualityRatio,
      render: (r) => formatRatio(r.learningQualityRatio),
    },
    {
      key: 'primaryNer',
      header: 'Primary NER (%)',
      align: 'right',
      sortValue: (r) => r.primaryNetEnrolmentPercent,
      render: (r) => formatPercent(r.primaryNetEnrolmentPercent),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Learning Quality Analysis (LAYS)"
        description="Evaluate whether school attendance translates into actual learning outcomes using Learning-Adjusted Years of Schooling."
        dataSourceType={meta?.dataSourceType ?? 'DEMO_SAMPLE'}
      />

      <InfoBanner tone="teal" title="Attendance vs. Learning Outcomes">
        <strong>School attendance and actual learning outcomes are distinct concepts.</strong> A country can achieve high primary enrolment (&gt;90%) while students only acquire 5â€“6 learning-adjusted years of schooling due to instructional quality gaps.
      </InfoBanner>

      <MetricStrip
        items={[
          {
            label: 'Average LAYS',
            value: formatYears(avgLays),
            subtext: `Across ${valid.length} reporting countries (${selectedYear})`,
          },
          {
            label: 'Highest Reported LAYS',
            value: highest ? formatYears(highest.lays) : 'Unavailable',
            subtext: highest ? `${highest.countryName} (${highest.iso3})` : 'No data',
          },
          {
            label: 'Lowest Reported LAYS',
            value: lowest ? formatYears(lowest.lays) : 'Unavailable',
            subtext: lowest ? `${lowest.countryName} (${lowest.iso3})` : 'No data',
          },
          {
            label: 'Mean Expected Years',
            value:
              valid.length > 0
                ? formatYears(
                    valid.reduce((s, r) => s + (r.expectedYearsOfSchooling ?? 0), 0) /
                      valid.length
                  )
                : 'Unavailable',
            subtext: 'Schooling before quality adjustment',
          },
        ]}
      />

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartContainer
          title="Education Access vs. Learning Outcomes (LAYS)"
          subtitle="Primary Net Enrolment Rate (%) compared with LAYS (years)"
          footerNote="Countries in the bottom-right quadrant show high enrolment but low learning-adjusted years."
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 15, right: 20, bottom: 15, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.09)" />
                <XAxis
                  type="number"
                  dataKey="enrolment"
                  name="Primary NER"
                  domain={[55, 100]}
                  unit="%"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="number"
                  dataKey="lays"
                  name="LAYS"
                  domain={[3, 13]}
                  unit="y"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <ZAxis range={[70, 70]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload as {
                      name: string;
                      enrolment: number;
                      lays: number;
                    };
                    return (
                      <div className="rounded-xl border border-neutral-200 bg-white/95 p-2.5 text-xs text-neutral-950 shadow-lg">
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-neutral-300">Primary NER: {p.enrolment.toFixed(1)}%</p>
                        <p className="font-medium text-emerald-800">LAYS: {p.lays.toFixed(1)} yrs</p>
                      </div>
                    );
                  }}
                />
                <Scatter name="Countries" data={scatterData} fill="#047857" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>

        <ChartContainer
          title="Regional LAYS Comparison"
          subtitle="Mean Learning-Adjusted Years of Schooling by world region"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.regionalAverages}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.09)" horizontal={false} />
                <XAxis type="number" domain={[0, 14]} unit="y" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="region"
                  width={145}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [formatYears(Number(value)), 'Regional Mean LAYS']}
                  contentStyle={{ backgroundColor: 'rgba(255,255,255,0.97)', borderColor: 'rgba(15,23,42,0.12)', borderRadius: 10, fontSize: 12, color: '#0F172A' }}
                />
                <Bar dataKey="averageLays" fill="#0F172A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>
      </div>

      <div className="mb-6">
        <ChartContainer
          title="Historical Trajectory: Expected Schooling vs. LAYS"
          subtitle="Gap between total expected years and learning-adjusted years (2019â€“2023)"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trends} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.09)" />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 15]} unit="y" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value) => [formatYears(Number(value))]}
                  contentStyle={{ backgroundColor: 'rgba(255,255,255,0.97)', borderColor: 'rgba(15,23,42,0.12)', borderRadius: 10, fontSize: 12, color: '#0F172A' }}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: '#E5E5E5' }} />
                <Line
                  type="monotone"
                  dataKey="expectedYears"
                  name="Expected Years of Schooling"
                  stroke="#0F172A"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#FFFFFF' }}
                />
                <Line
                  type="monotone"
                  dataKey="lays"
                  name="Learning-Adjusted Years (LAYS)"
                  stroke="#047857"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#2DD4BF' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>
      </div>

      <ChartContainer title="Country Learning Quality Breakdown">
        <DataTable
          columns={columns}
          data={data.records}
          rowKey={(r) => `${r.iso3}-${r.year}`}
          initialSortKey="lays"
        />
      </ChartContainer>
    </div>
  );
}


