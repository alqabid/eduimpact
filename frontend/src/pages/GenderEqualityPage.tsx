import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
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
import type { GenderAnalysis } from '../types';
import { formatPercent, formatRatio, formatSignedPoints } from '../utils/formatters';

type EducationLevel = 'primary' | 'secondary' | 'tertiary';

export function GenderEqualityPage() {
  const { selectedCountry, selectedYear, mockMode } = useFilters();
  const [level, setLevel] = useState<EducationLevel>('primary');

  const { data, meta, loading, error, refetch } = useApiQuery(
    () => eduImpactApi.getEducationGender({ country: selectedCountry, year: selectedYear }),
    [selectedCountry, selectedYear, mockMode]
  );

  if (loading) return <LoadingState message="Loading gender equality indicators..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const avg = (vals: (number | null)[]) => {
    const valid = vals.filter((v): v is number => v !== null);
    if (valid.length === 0) return null;
    return valid.reduce((a, b) => a + b, 0) / valid.length;
  };

  const avgPrimaryGpi = avg(data.records.map((r) => r.primaryGpi));
  const avgSecondaryGpi = avg(data.records.map((r) => r.secondaryGpi));
  const avgTertiaryGpi = avg(data.records.map((r) => r.tertiaryGpi));
  const avgPrimaryGap = avg(data.records.map((r) => r.primaryGenderGap));

  const chartRecords = data.records.slice(0, 12).map((r) => ({
    iso3: r.iso3,
    countryName: r.countryName,
    female:
      level === 'primary'
        ? r.femalePrimaryNer
        : level === 'secondary'
          ? r.femaleSecondaryNer
          : r.femaleTertiaryGer,
    male:
      level === 'primary'
        ? r.malePrimaryNer
        : level === 'secondary'
          ? r.maleSecondaryNer
          : r.maleTertiaryGer,
  }));

  const levelLabel =
    level === 'primary'
      ? 'Primary Net Enrolment Rate (NER %)'
      : level === 'secondary'
        ? 'Secondary Net Enrolment Rate (NER %)'
        : 'Tertiary Gross Enrolment Ratio (GER %)';

  const columns: ColumnDef<GenderAnalysis>[] = [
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
      key: 'primaryNer',
      header: 'Primary NER (F / M)',
      align: 'right',
      sortValue: (r) => r.primaryGpi,
      render: (r) => (
        <span>
          {formatPercent(r.femalePrimaryNer)} / {formatPercent(r.malePrimaryNer)}
        </span>
      ),
    },
    {
      key: 'primaryGap',
      header: 'Primary Gap (Fâˆ’M)',
      align: 'right',
      sortValue: (r) => r.primaryGenderGap,
      render: (r) => (
        <span
          className={
            (r.primaryGenderGap ?? 0) < -2
              ? 'font-semibold text-rose-300'
              : 'text-neutral-200'
          }
        >
          {formatSignedPoints(r.primaryGenderGap)}
        </span>
      ),
    },
    {
      key: 'primaryGpi',
      header: 'Primary GPI (F/M)',
      align: 'right',
      sortValue: (r) => r.primaryGpi,
      render: (r) => (
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
            r.primaryGpi === null
              ? 'bg-white/10 text-slate-600'
              : r.primaryGpi >= 0.97 && r.primaryGpi <= 1.03
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-500/20 text-amber-200'
          }`}
        >
          {formatRatio(r.primaryGpi)}
        </span>
      ),
    },
    {
      key: 'secondaryGpi',
      header: 'Secondary GPI',
      align: 'right',
      sortValue: (r) => r.secondaryGpi,
      render: (r) => formatRatio(r.secondaryGpi),
    },
    {
      key: 'tertiaryGer',
      header: 'Tertiary GER (F / M)',
      align: 'right',
      sortValue: (r) => r.tertiaryGpi,
      render: (r) => (
        <span className="text-neutral-300">
          {formatPercent(r.femaleTertiaryGer)} / {formatPercent(r.maleTertiaryGer)}
        </span>
      ),
    },
    {
      key: 'tertiaryGpi',
      header: 'Tertiary GPI',
      align: 'right',
      sortValue: (r) => r.tertiaryGpi,
      render: (r) => formatRatio(r.tertiaryGpi),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Gender Equality & Parity Analysis"
        description="Evaluate gender gaps (Female âˆ’ Male) and Gender Parity Index (Female Ã· Male) across primary, secondary, and tertiary education."
        dataSourceType={meta?.dataSourceType ?? 'DEMO_SAMPLE'}
      />

      <InfoBanner tone="warning" title="Methodological Integrity: NER vs. GER">
        <strong>Primary and Secondary Net Enrolment Rates (NER)</strong> measure age-specific participation (0â€“100%). <strong>Tertiary Gross Enrolment Ratio (GER)</strong> includes students of any age divided by the 5-year post-secondary cohort and can exceed 100%. These two metrics are displayed separately and never averaged together.
      </InfoBanner>

      <MetricStrip
        items={[
          {
            label: 'Primary GPI (Mean)',
            value: formatRatio(avgPrimaryGpi),
            badge: 'F Ã· M',
            subtext: 'Parity band: 0.97 â€“ 1.03',
          },
          {
            label: 'Primary Gender Gap',
            value: formatSignedPoints(avgPrimaryGap),
            badge: 'F âˆ’ M',
            subtext: 'Negative indicates female under-enrolment',
          },
          {
            label: 'Secondary GPI (Mean)',
            value: formatRatio(avgSecondaryGpi),
            badge: 'NER Ratio',
            subtext: 'Age-specific secondary parity',
          },
          {
            label: 'Tertiary GPI (Mean)',
            value: formatRatio(avgTertiaryGpi),
            badge: 'GER Ratio',
            subtext: 'Gross ratio â€” isolated from NER',
          },
        ]}
      />

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartContainer
          title="Gender Enrolment Comparison by Level"
          subtitle={`${levelLabel} Â· Year ${selectedYear}`}
          rightSlot={
            <div className="inline-flex rounded-full border border-white/15 bg-black/40 p-0.5 text-xs">
              {(['primary', 'secondary', 'tertiary'] as EducationLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-full px-3 py-1 font-semibold capitalize transition-colors ${
                    level === lvl
                      ? 'bg-white text-neutral-950'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          }
          footerNote={
            level === 'tertiary'
              ? 'Metric: Gross Enrolment Ratio (GER %). Not directly comparable to Primary/Secondary NER.'
              : 'Metric: Net Enrolment Rate (NER %).'
          }
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartRecords} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.09)" vertical={false} />
                <XAxis dataKey="iso3" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value) => [`${Number(value).toFixed(1)}%`]}
                  contentStyle={{ backgroundColor: 'rgba(255,255,255,0.97)', borderColor: 'rgba(15,23,42,0.12)', borderRadius: 10, fontSize: 12, color: '#0F172A' }}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: '#E5E5E5' }} />
                <Bar dataKey="female" name="Female (%)" fill="#047857" radius={[4, 4, 0, 0]} />
                <Bar dataKey="male" name="Male (%)" fill="#0F172A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>

        <ChartContainer
          title="Historical Primary Gender Parity Index (GPI)"
          subtitle="Longitudinal progression toward the 0.97â€“1.03 parity band"
          footerNote="GPI < 0.97 indicates female disadvantage; GPI > 1.03 indicates male disadvantage."
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trends} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.09)" />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0.8, 1.1]} tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value) => [formatRatio(Number(value)), 'Primary GPI']}
                  contentStyle={{ backgroundColor: 'rgba(255,255,255,0.97)', borderColor: 'rgba(15,23,42,0.12)', borderRadius: 10, fontSize: 12, color: '#0F172A' }}
                />
                <ReferenceLine y={1.0} stroke="#065F46" strokeDasharray="4 4" label={{ value: 'Parity (1.00)', position: 'insideTopRight', fontSize: 11, fill: '#065F46' }} />
                <Line
                  type="monotone"
                  dataKey="primaryGpi"
                  name="Primary GPI"
                  stroke="#047857"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#2DD4BF' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>
      </div>

      <ChartContainer
        title="Country Gender Parity & Enrolment Matrix"
        subtitle="Primary & Secondary NER (%) shown alongside independent Tertiary GER (%)"
      >
        <DataTable
          columns={columns}
          data={data.records}
          rowKey={(r) => `${r.iso3}-${r.year}`}
          initialSortKey="primaryGpi"
          initialSortDir="asc"
        />
      </ChartContainer>
    </div>
  );
}


