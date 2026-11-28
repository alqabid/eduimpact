import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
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
} from '../components/common';
import type { ColumnDef } from '../components/common';
import { useFilters } from '../context/FilterContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { eduImpactApi } from '../services/eduImpactApi';
import type { CountryInterventionProfile, FailureArchetype } from '../types';
import { formatCount } from '../utils/formatters';

const ARCHETYPE_COLORS: Record<FailureArchetype, string> = {
  ACCESS_GAP: '#9F1239',
  RETENTION_LEAK: '#B45309',
  QUALITY_TRAP: '#1D4ED8',
  GENDER_BARRIER: '#6D28D9',
  READY_TO_SCALE: '#065F46',
  INSUFFICIENT_DATA: '#64748B',
};

const ARCHETYPE_BADGE: Record<FailureArchetype, string> = {
  ACCESS_GAP: 'border-rose-200 bg-rose-50 text-rose-800',
  RETENTION_LEAK: 'border-amber-200 bg-amber-50 text-amber-800',
  QUALITY_TRAP: 'border-sky-200 bg-sky-50 text-sky-800',
  GENDER_BARRIER: 'border-violet-200 bg-violet-50 text-violet-800',
  READY_TO_SCALE: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  INSUFFICIENT_DATA: 'border-neutral-200 bg-neutral-100 text-neutral-600',
};

export function WhereToActPage() {
  const { selectedCountry, selectedYear, mockMode } = useFilters();
  const [archetypeFilter, setArchetypeFilter] = useState<'ALL' | FailureArchetype>('ALL');
  const [selectedProfile, setSelectedProfile] = useState<CountryInterventionProfile | null>(null);

  const query = useApiQuery(
    () =>
      eduImpactApi.getInterventions({
        country: selectedCountry === 'ALL' ? undefined : selectedCountry,
        year: selectedYear,
      }),
    [selectedCountry, selectedYear, mockMode]
  );

  const data = query.data;

  const filteredProfiles = useMemo(() => {
    const list = data?.profiles ?? [];
    if (archetypeFilter === 'ALL') return list;
    return list.filter((p) => p.failureType === archetypeFilter);
  }, [data, archetypeFilter]);

  const archetypeBars = useMemo(() => {
    const counts = data?.archetypeCounts ?? {};
    return (
      ['ACCESS_GAP', 'RETENTION_LEAK', 'QUALITY_TRAP', 'GENDER_BARRIER', 'READY_TO_SCALE'] as FailureArchetype[]
    ).map((key) => ({
      archetype: key,
      label:
        key === 'ACCESS_GAP'
          ? 'Access Gap'
          : key === 'RETENTION_LEAK'
            ? 'Retention Leak'
            : key === 'QUALITY_TRAP'
              ? 'Quality Trap'
              : key === 'GENDER_BARRIER'
                ? 'Gender Barrier'
                : 'Ready to Scale',
      count: counts[key] ?? 0,
      fill: ARCHETYPE_COLORS[key],
    }));
  }, [data]);

  const scatterPoints = useMemo(() => {
    return filteredProfiles
      .filter((p) => p.efficiencyScore !== null && p.climateUrgencyScore !== null)
      .map((p) => ({
        iso3: p.iso3,
        name: p.countryName,
        efficiencyScore: p.efficiencyScore as number,
        climateUrgencyScore: p.climateUrgencyScore as number,
        oosc: p.ooscTotal ?? 50000,
        failureLabel: p.failureLabel,
        fill: ARCHETYPE_COLORS[p.failureType],
      }));
  }, [filteredProfiles]);

  const columns: ColumnDef<CountryInterventionProfile>[] = [
    {
      key: 'countryName',
      header: 'Country',
      sortValue: (r) => r.countryName,
      render: (r) => (
        <button
          type="button"
          onClick={() => setSelectedProfile(r)}
          className="text-left hover:underline"
        >
          <span className="font-semibold text-neutral-950">{r.countryName}</span>
          <span className="ml-1.5 text-xs text-neutral-500">{r.iso3}</span>
        </button>
      ),
    },
    {
      key: 'efficiencyScore',
      header: 'Efficiency Priority',
      align: 'right',
      sortValue: (r) => r.efficiencyScore ?? -1,
      render: (r) =>
        r.efficiencyScore !== null ? (
          <span className="font-semibold text-neutral-950">{r.efficiencyScore.toFixed(1)}</span>
        ) : (
          <span className="text-neutral-400">—</span>
        ),
    },
    {
      key: 'failureType',
      header: 'Primary Bottleneck',
      sortValue: (r) => r.failureLabel,
      render: (r) => (
        <span
          className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${ARCHETYPE_BADGE[r.failureType]}`}
        >
          {r.failureLabel}
        </span>
      ),
    },
    {
      key: 'retentionDropOffPp',
      header: 'Sec. Drop-off (Proxy)',
      align: 'right',
      sortValue: (r) => r.retentionDropOffPp ?? -1,
      render: (r) =>
        r.retentionDropOffPp !== null ? `${r.retentionDropOffPp.toFixed(1)} pp` : '—',
    },
    {
      key: 'lays',
      header: 'LAYS',
      align: 'right',
      sortValue: (r) => r.lays ?? -1,
      render: (r) => (r.lays !== null ? `${r.lays.toFixed(1)} yrs` : '—'),
    },
    {
      key: 'climateUrgencyScore',
      header: 'Climate Urgency',
      align: 'right',
      sortValue: (r) => r.climateUrgencyScore ?? -1,
      render: (r) =>
        r.climateUrgencyScore !== null ? `${r.climateUrgencyScore.toFixed(1)}` : '—',
    },
    {
      key: 'matchedInterventionTitle',
      header: 'Matched SDG 12 Action',
      render: (r) => (
        <div className="max-w-xs">
          <p className="text-xs font-semibold text-emerald-700">{r.matchedInterventionTitle}</p>
          <p className="mt-0.5 line-clamp-2 text-[11px] text-neutral-500">
            {r.whyThisPreventsWaste}
          </p>
        </div>
      ),
    },
  ];

  const activeDetail = selectedProfile ?? filteredProfiles[0] ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Where to Act: Matched SDG 12 Interventions"
        description="Classifies each country's dominant education bottleneck (access, primary-to-secondary drop-off proxy, learning quality, or gender barrier) alongside ND-GAIN climate urgency so resources go where they prevent waste."
        dataSourceType="STATISTICAL_SCORING"
        badgeText="Efficiency + ND-GAIN Engine"
      />

      {query.loading && <LoadingState message="Computing country bottlenecks & climate urgency..." />}
      {query.error && <ErrorState message={query.error} onRetry={query.refetch} />}

      {data && (
        <>
          <MetricStrip
            items={[
              {
                label: 'Countries Analysed',
                value: String(data.countriesAnalysed),
                subtext: `${data.ndgainCoverageCount} matched with ND-GAIN climate scores`,
              },
              {
                label: 'Quality Trap',
                value: String(data.archetypeCounts.QUALITY_TRAP ?? 0),
                subtext: 'Enrolled, low LAYS (< 6.5 yrs)',
                badge: 'LAYS',
              },
              {
                label: 'Retention Leak',
                value: String(data.archetypeCounts.RETENTION_LEAK ?? 0),
                subtext: 'Primary → secondary NER drop ≥ 15 pp',
                badge: 'Proxy',
              },
              {
                label: 'Access & Gender Barriers',
                value: String(
                  (data.archetypeCounts.ACCESS_GAP ?? 0) +
                    (data.archetypeCounts.GENDER_BARRIER ?? 0)
                ),
                subtext: 'High OOSC or gender parity gap',
                badge: 'SDG 4.5',
              },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['ALL', 'All Countries'],
                ['ACCESS_GAP', 'Access Gap'],
                ['RETENTION_LEAK', 'Retention Leak'],
                ['QUALITY_TRAP', 'Quality Trap'],
                ['GENDER_BARRIER', 'Gender Barrier'],
                ['READY_TO_SCALE', 'Ready to Scale'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setArchetypeFilter(key)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  archetypeFilter === key
                    ? 'border-neutral-950 bg-neutral-950 text-white shadow-sm'
                    : 'border-neutral-200 bg-white/85 text-neutral-600 hover:border-neutral-300 hover:bg-white hover:text-neutral-950'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ChartContainer
              title="Education Underutilization vs. ND-GAIN Climate Urgency"
              subtitle="Top-right quadrant: countries with both high educational waste/need and high climate vulnerability."
            >
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 12, right: 16, bottom: 12, left: 0 }}>
                    <CartesianGrid stroke="rgba(15,23,42,0.08)" />
                    <XAxis
                      type="number"
                      dataKey="efficiencyScore"
                      name="Efficiency Priority"
                      domain={[0, 100]}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      label={{
                        value: 'Education Efficiency Priority (0–100)',
                        position: 'insideBottom',
                        offset: -4,
                        fill: '#64748b',
                        fontSize: 11,
                      }}
                    />
                    <YAxis
                      type="number"
                      dataKey="climateUrgencyScore"
                      name="Climate Urgency"
                      domain={[0, 100]}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                    />
                    <ZAxis type="number" dataKey="oosc" range={[40, 240]} />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3' }}
                      contentStyle={{
                        backgroundColor: 'rgba(255,255,255,0.96)',
                        border: '1px solid rgba(15,23,42,0.1)',
                        borderRadius: '12px',
                        color: '#0f172a',
                        fontSize: '12px',
                      }}
                      formatter={(val: unknown, name: unknown) => [
                        typeof val === 'number' ? val.toFixed(1) : String(val ?? ''),
                        String(name ?? ''),
                      ]}
                      labelFormatter={(_l, payload) => {
                        const pt = payload?.[0]?.payload as
                          | { name: string; failureLabel: string }
                          | undefined;
                        return pt ? `${pt.name} — ${pt.failureLabel}` : '';
                      }}
                    />
                    <Scatter data={scatterPoints}>
                      {scatterPoints.map((pt) => (
                        <Cell key={pt.iso3} fill={pt.fill} fillOpacity={0.85} />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </ChartContainer>

            <ChartContainer
              title="Bottleneck Share Across Analysed Countries"
              subtitle="Different bottlenecks require different SDG 12 interventions to avoid wasted spending."
            >
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={archetypeBars.filter((b) => b.count > 0)}
                      dataKey="count"
                      nameKey="label"
                      cx="50%"
                      cy="48%"
                      innerRadius={56}
                      outerRadius={92}
                      paddingAngle={3}
                    >
                      {archetypeBars
                        .filter((b) => b.count > 0)
                        .map((b) => (
                          <Cell key={b.archetype} fill={b.fill} />
                        ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: unknown, name: unknown) => [
                        `${String(val ?? 0)} countries`,
                        String(name ?? ''),
                      ]}
                      contentStyle={{
                        backgroundColor: 'rgba(255,255,255,0.97)',
                        border: '1px solid rgba(15,23,42,0.12)',
                        borderRadius: '12px',
                        color: '#0f172a',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', color: '#334155' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </ChartContainer>
          </div>

          {activeDetail && (
            <div className="bento-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${ARCHETYPE_BADGE[activeDetail.failureType]}`}
                  >
                    {activeDetail.failureLabel}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-neutral-950">
                    {activeDetail.countryName} ({activeDetail.iso3}) —{' '}
                    {activeDetail.matchedInterventionTitle}
                  </h3>
                  <p className="mt-1 text-sm text-neutral-600">
                    {activeDetail.matchedInterventionSummary}
                  </p>
                  <p className="mt-2 text-xs text-emerald-700">
                    <strong>Why this prevents waste:</strong> {activeDetail.whyThisPreventsWaste}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-right sm:grid-cols-4">
                  <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/90 px-3 py-2">
                    <div className="text-[11px] text-neutral-500">OOSC</div>
                    <div className="text-sm font-semibold text-neutral-950">
                      {activeDetail.ooscTotal !== null
                        ? formatCount(activeDetail.ooscTotal, true)
                        : '—'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/90 px-3 py-2">
                    <div className="text-[11px] text-neutral-500">Drop-off Proxy</div>
                    <div className="text-sm font-semibold text-neutral-950">
                      {activeDetail.retentionDropOffPp !== null
                        ? `${activeDetail.retentionDropOffPp.toFixed(1)} pp`
                        : '—'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/90 px-3 py-2">
                    <div className="text-[11px] text-neutral-500">LAYS</div>
                    <div className="text-sm font-semibold text-neutral-950">
                      {activeDetail.lays !== null ? `${activeDetail.lays.toFixed(1)}y` : '—'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/90 px-3 py-2">
                    <div className="text-[11px] text-neutral-500">ND-GAIN Vuln.</div>
                    <div className="text-sm font-semibold text-neutral-950">
                      {activeDetail.climateVulnerability !== null
                        ? activeDetail.climateVulnerability.toFixed(3)
                        : '—'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DataTable
            columns={columns}
            data={filteredProfiles}
            rowKey={(r) => r.iso3}
            initialSortKey="efficiencyScore"
            initialSortDir="desc"
          />

          <InfoBanner tone="info" title="Methodology & Transparent Proxies">
            {data.methodologySummary} {data.proxiesAndLimitations.join(' ')}
          </InfoBanner>
        </>
      )}
    </div>
  );
}
