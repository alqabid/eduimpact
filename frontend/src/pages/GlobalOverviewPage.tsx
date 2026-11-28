import {
  ArrowRight,
  BrainCircuit,
  ChevronRight,
  Globe2,
  Leaf,
  Plus,
  Recycle,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EduImpactLogo, ErrorState, LoadingState } from '../components/common';
import { GlobalEducationMap } from '../components/maps/GlobalEducationMap';
import { useFilters } from '../context/FilterContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { eduImpactApi } from '../services/eduImpactApi';
import {
  formatCount,
  formatPercent,
  formatRatio,
  formatYears,
} from '../utils/formatters';

type SpotlightTab = 'overview' | 'priorities' | 'sdg12';

export function GlobalOverviewPage() {
  const { selectedCountry, setSelectedCountry, selectedYear, mockMode } = useFilters();
  const [spotlightTab, setSpotlightTab] = useState<SpotlightTab>('overview');
  const [railTab, setRailTab] = useState<'priorities' | 'shortcuts'>('priorities');
  const mapSectionRef = useRef<HTMLDivElement>(null);

  const { data, meta, loading, error, refetch } = useApiQuery(
    () => eduImpactApi.getOverview({ country: selectedCountry, year: selectedYear }),
    [selectedCountry, selectedYear, mockMode]
  );

  if (loading) return <LoadingState message="Loading EduImpact intelligence cockpit..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const { summary } = data;
  const topPriority = data.priorityHighlights[0];

  const scrollToMap = () => {
    mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="animate-fade-up grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT / CENTER MAIN WORKSPACE */}
      <div className="space-y-6 lg:col-span-8 xl:col-span-9">
        {/* HERO SPOTLIGHT BENTO CARD */}
        <section className="bento-card grid grid-cols-1 gap-5 p-4 sm:p-5 md:grid-cols-12">
          {/* Left Glassy Black Visual Intelligence Panel */}
          <div className="glass-black relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl p-4 text-neutral-950 md:col-span-6">
            {/* Top Floating Badges */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-100 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
                <Globe2 className="h-3.5 w-3.5 text-emerald-800" />
                <span>{summary.countriesAnalysed} Countries</span>
              </div>
              <div className="rounded-full border border-neutral-200 bg-neutral-100 px-3 py-1 font-mono text-[11px] font-medium text-neutral-600 backdrop-blur-md">
                {meta?.isMock ? `DEMO Â· ${summary.referenceYear}` : `LIVE Â· ${summary.referenceYear}`}
              </div>
            </div>

            {/* Center High-Contrast Chart Visual */}
            <div className="relative z-10 my-3 h-32 w-full rounded-xl border border-neutral-200/70 bg-neutral-50/80 p-2.5">
              <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                Top LAYS Countries (Years)
              </p>
              <div className="h-22 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.laysComparison.slice(0, 8)}>
                    <CartesianGrid stroke="rgba(15,23,42,0.08)" vertical={false} />
                    <XAxis dataKey="iso3" tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} />
                    <YAxis hide domain={[0, 14]} />
                    <Tooltip
                      formatter={(v) => [formatYears(Number(v)), 'LAYS']}
                      contentStyle={{
                        backgroundColor: '#0A0B0E',
                        borderColor: '#404040',
                        borderRadius: 10,
                        fontSize: 11,
                        color: '#0F172A',
                      }}
                    />
                    <Bar dataKey="lays" fill="#0F172A" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bottom Dark Glass Stat + Crisp White CTA */}
            <div className="relative z-10 flex items-center justify-between gap-3 rounded-2xl border border-neutral-200/70 bg-neutral-50/80 p-3 backdrop-blur-md">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-500">
                  Out-of-School (Count)
                </p>
                <p className="font-mono-num text-lg font-bold text-neutral-950">
                  {formatCount(summary.totalOutOfSchoolPopulation, true)}
                </p>
              </div>
              <button
                type="button"
                onClick={scrollToMap}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-neutral-950 transition-transform hover:scale-105"
              >
                <span>Open Atlas</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Right Narrative & 3-Tab Switcher (Global Pulse Dark Glass Style) */}
          <div className="flex flex-col justify-between md:col-span-6">
            <div>
              {/* Segmented Pill Switcher */}
              <div className="inline-flex w-full rounded-full border border-neutral-200 bg-neutral-100/90 p-1">
                {(
                  [
                    { id: 'overview', label: 'Overview' },
                    { id: 'priorities', label: 'Priorities' },
                    { id: 'sdg12', label: 'SDG 12' },
                  ] as { id: SpotlightTab; label: string }[]
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSpotlightTab(t.id)}
                    className={`flex-1 rounded-full py-1.5 text-xs font-semibold transition-all ${
                      spotlightTab === t.id
                        ? 'bg-white text-neutral-950 shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-950'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {spotlightTab === 'overview' && (
                <div className="mt-5 space-y-3">
                  <p className="text-xs font-semibold text-emerald-800">
                    Global Education Intelligence Â· {summary.referenceYear}
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
                    Global Access & Learning Quality Brief
                  </h1>
                  <p className="text-xs leading-relaxed text-neutral-600 sm:text-sm">
                    Track out-of-school populations (reported headcounts), gender parity across primary and secondary NER, and Learning-Adjusted Years of Schooling (LAYS) without conflating attendance with outcomes.
                  </p>
                </div>
              )}

              {spotlightTab === 'priorities' && (
                <div className="mt-5 space-y-3">
                  <p className="text-xs font-semibold text-rose-300">
                    Priority Alert Â· {topPriority?.countryName ?? 'Global'}
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
                    {topPriority?.challengeTitle ?? 'Priority Intervention Signals'}
                  </h1>
                  <p className="text-xs leading-relaxed text-neutral-600 sm:text-sm">
                    {topPriority?.evidenceNote ??
                      'Countries with high out-of-school headcounts or severe LAYS deficits are surfaced for targeted policy support.'}
                  </p>
                </div>
              )}

              {spotlightTab === 'sdg12' && (
                <div className="mt-5 space-y-3">
                  <p className="text-xs font-semibold text-emerald-800">
                    SDG 12 Â· Responsible Consumption
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
                    Circular Textbook & Resource Allocation
                  </h1>
                  <p className="text-xs leading-relaxed text-neutral-600 sm:text-sm">
                    Simulate inter-school transfers of reusable textbooks and STEM kits from surplus districts to shortage schools to cut procurement waste (clearly labelled simulated demo data).
                  </p>
                </div>
              )}
            </div>

            {/* Bottom Attribution & Action */}
            <div className="mt-6 flex items-center justify-between border-t border-neutral-200/80 pt-4">
              <div className="flex items-center gap-2.5">
                <EduImpactLogo variant="light" className="h-6 w-auto" />
              </div>
              <Link
                to={
                  spotlightTab === 'priorities'
                    ? '/intelligence/priorities'
                    : spotlightTab === 'sdg12'
                      ? '/sustainability/resources'
                      : '/info/methodology'
                }
                className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-100 px-3.5 py-1.5 text-xs font-semibold text-neutral-950 transition-colors hover:bg-neutral-200/80"
              >
                <span>
                  {spotlightTab === 'priorities'
                    ? 'View Priorities'
                    : spotlightTab === 'sdg12'
                      ? 'Open Simulator'
                      : 'Methodology'}
                </span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* 3-COLUMN ATMOSPHERIC FROSTED MODULE CARDS */}
        <div>
          <div className="glass-black mb-4 flex items-center justify-between rounded-2xl px-4 py-3">
            <h2 className="text-base font-bold tracking-tight text-neutral-950">
              Core Analytical Modules{' '}
              <span className="ml-1 text-xs font-semibold text-neutral-600">
                ({summary.countriesAnalysed} countries)
              </span>
            </h2>
            <Link
              to="/info/data-sources"
              className="text-xs font-semibold text-emerald-800 hover:underline"
            >
              Data Sources â†’
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Card 1: Education Access â€” Smoked Frosted Glass Card (Onda style) */}
            <div className="glass-black group flex flex-col justify-between rounded-[30px] p-4 text-neutral-950 transition-all duration-300 hover:-translate-y-1">
              {/* Top Rounded Photo Window with Floating Glass Pills */}
              <div className="relative h-36 overflow-hidden rounded-2xl">
                <img
                  src="/images/edu-access.jpg"
                  alt="Education Access"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />
                <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5">
                  <span className="rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-neutral-950 backdrop-blur-md">
                    Counts Only
                  </span>
                  <span className="rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-neutral-950 backdrop-blur-md">
                    {summary.countriesAnalysed} Countries
                  </span>
                </div>
              </div>

              {/* Clean Hairline Info + Crisp White Mini Chart */}
              <div className="mt-4 space-y-3 px-1">
                <div className="flex items-center justify-between border-b border-neutral-200/80 pb-2">
                  <h3 className="text-base font-bold tracking-tight text-neutral-950">
                    Education Access
                  </h3>
                  <span className="font-mono-num text-sm font-bold text-neutral-950">
                    {formatCount(summary.totalOutOfSchoolPopulation, true)}
                  </span>
                </div>

                <div className="rounded-2xl border border-neutral-200/80 bg-neutral-50/90 p-2.5">
                  <div className="h-24 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.regionalOutOfSchool.slice(0, 4)} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" vertical={false} />
                        <XAxis
                          dataKey="region"
                          tickFormatter={(v: string) => v.split(' ')[0]}
                          tick={{ fontSize: 10, fill: '#475569' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          formatter={(v) => [formatCount(Number(v), true), 'Headcount']}
                          contentStyle={{
                            backgroundColor: 'rgba(255,255,255,0.97)',
                            borderColor: 'rgba(15,23,42,0.12)',
                            borderRadius: 10,
                            fontSize: 11,
                            color: '#0F172A',
                          }}
                        />
                        <Bar dataKey="totalCount" fill="#0F172A" radius={[5, 5, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <Link
                  to="/education/access"
                  className="block w-full rounded-full bg-white py-2.5 text-center text-xs font-bold text-neutral-950 shadow-md transition-transform hover:scale-[1.02] hover:bg-neutral-100"
                >
                  Explore Access
                </Link>
              </div>
            </div>

            {/* Card 2: Gender Parity â€” Smoked Frosted Glass Card (Onda style) */}
            <div className="glass-black group flex flex-col justify-between rounded-[30px] p-4 text-neutral-950 transition-all duration-300 hover:-translate-y-1">
              <div className="relative h-36 overflow-hidden rounded-2xl">
                <img
                  src="/images/edu-parity.jpg"
                  alt="Gender Parity"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />
                <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5">
                  <span className="rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-neutral-950 backdrop-blur-md">
                    Primary NER
                  </span>
                  <span className="rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-neutral-950 backdrop-blur-md">
                    0.97â€“1.03 Band
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-3 px-1">
                <div className="flex items-center justify-between border-b border-neutral-200/80 pb-2">
                  <h3 className="text-base font-bold tracking-tight text-neutral-950">
                    Gender Parity
                  </h3>
                  <span className="font-mono-num text-sm font-bold text-neutral-950">
                    {formatRatio(summary.averagePrimaryGpi)} GPI
                  </span>
                </div>

                <div className="rounded-2xl border border-neutral-200/80 bg-neutral-50/90 p-2.5">
                  <div className="h-24 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.genderOverview} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" vertical={false} />
                        <XAxis
                          dataKey="level"
                          tickFormatter={(v: string) => v.split(' ')[0]}
                          tick={{ fontSize: 10, fill: '#475569' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip
                          formatter={(v) => [`${Number(v).toFixed(1)}%`]}
                          contentStyle={{
                            backgroundColor: 'rgba(255,255,255,0.97)',
                            borderColor: 'rgba(15,23,42,0.12)',
                            borderRadius: 10,
                            fontSize: 11,
                            color: '#0F172A',
                          }}
                        />
                        <Bar dataKey="female" name="Female %" fill="#047857" radius={[5, 5, 0, 0]} />
                        <Bar dataKey="male" name="Male %" fill="#0F172A" radius={[5, 5, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <Link
                  to="/education/gender"
                  className="block w-full rounded-full bg-white py-2.5 text-center text-xs font-bold text-neutral-950 shadow-md transition-transform hover:scale-[1.02] hover:bg-neutral-100"
                >
                  Explore Parity
                </Link>
              </div>
            </div>

            {/* Card 3: Learning Quality â€” Smoked Frosted Glass Card (Onda style) */}
            <div className="glass-black group flex flex-col justify-between rounded-[30px] p-4 text-neutral-950 transition-all duration-300 hover:-translate-y-1">
              <div className="relative h-36 overflow-hidden rounded-2xl">
                <img
                  src="/images/edu-learning.jpg"
                  alt="Learning Quality"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />
                <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5">
                  <span className="rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-neutral-950 backdrop-blur-md">
                    LAYS Index
                  </span>
                  <span className="rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-neutral-950 backdrop-blur-md">
                    5yr Trend
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-3 px-1">
                <div className="flex items-center justify-between border-b border-neutral-200/80 pb-2">
                  <h3 className="text-base font-bold tracking-tight text-neutral-950">
                    Learning Quality
                  </h3>
                  <span className="font-mono-num text-sm font-bold text-neutral-950">
                    {formatYears(summary.averageLays)}
                  </span>
                </div>

                <div className="rounded-2xl border border-neutral-200/80 bg-neutral-50/90 p-2.5">
                  <div className="h-24 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.formalEducationTrends} margin={{ top: 6, right: 8, left: 8, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" vertical={false} />
                        <XAxis
                          dataKey="year"
                          tick={{ fontSize: 10, fill: '#475569' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis hide domain={['dataMin - 2', 'dataMax + 2']} />
                        <Tooltip
                          formatter={(v) => [`${Number(v).toFixed(1)}%`, 'Formal Share']}
                          contentStyle={{
                            backgroundColor: 'rgba(255,255,255,0.97)',
                            borderColor: 'rgba(15,23,42,0.12)',
                            borderRadius: 10,
                            fontSize: 11,
                            color: '#0F172A',
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="formalSharePercent"
                          stroke="#0F172A"
                          strokeWidth={2.5}
                          dot={{ r: 3.5, fill: '#2DD4BF', strokeWidth: 0 }}
                          activeDot={{ r: 5 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <Link
                  to="/education/learning"
                  className="block w-full rounded-full bg-white py-2.5 text-center text-xs font-bold text-neutral-950 shadow-md transition-transform hover:scale-[1.02] hover:bg-neutral-100"
                >
                  Explore Quality
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE WORLD MAP SECTION */}
        <div ref={mapSectionRef}>
          <GlobalEducationMap
            data={data.mapData}
            selectedCountryIso3={selectedCountry}
            onSelectCountry={setSelectedCountry}
          />
        </div>
      </div>

      {/* RIGHT INTELLIGENCE RAIL */}
      <aside className="space-y-6 lg:col-span-4 xl:col-span-3">
        {/* GLASSY BLACK FEATURE CARD */}
        <div className="glass-black rounded-3xl p-5 text-neutral-950">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold tracking-tight">
              Global <span className="text-emerald-800">Pulse</span>
            </h2>
            <span className="rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 font-mono text-[10px] text-neutral-600">
              {summary.referenceYear}
            </span>
          </div>

          {/* Pill Domain Tags */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Link
              to="/education/access"
              className="rounded-full border border-neutral-200/70 bg-neutral-50/80 px-2.5 py-1 text-[10px] font-semibold text-neutral-700 hover:bg-neutral-200/70"
            >
              â€¢ Access
            </Link>
            <Link
              to="/education/learning"
              className="rounded-full border border-neutral-200/70 bg-neutral-50/80 px-2.5 py-1 text-[10px] font-semibold text-neutral-700 hover:bg-neutral-200/70"
            >
              â€¢ LAYS
            </Link>
            <Link
              to="/education/gender"
              className="rounded-full border border-neutral-200/70 bg-neutral-50/80 px-2.5 py-1 text-[10px] font-semibold text-neutral-700 hover:bg-neutral-200/70"
            >
              â€¢ GPI
            </Link>
            <Link
              to="/sustainability/resources"
              className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              + SDG 12
            </Link>
          </div>

          {/* Inner Dark Sparkline Metric Box */}
          <div className="mt-4 rounded-2xl border border-neutral-200/80 bg-neutral-50/90 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-neutral-700">
                Formal Education Share
              </span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                5yr Trend
              </span>
            </div>
            <p className="font-mono-num mt-1 text-2xl font-bold text-neutral-950">
              {formatPercent(summary.averageFormalEducationShare)}
            </p>
            <div className="mt-3 h-20 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.formalEducationTrends} margin={{ top: 5, right: 6, left: 6, bottom: 0 }}>
                  <XAxis dataKey="year" tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis hide domain={['dataMin - 2', 'dataMax + 2']} />
                  <Tooltip
                    formatter={(v) => [`${Number(v).toFixed(1)}%`, 'Formal Share']}
                    contentStyle={{
                      backgroundColor: '#0A0B0E',
                      borderColor: '#404040',
                      borderRadius: 10,
                      fontSize: 11,
                      color: '#0F172A',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="formalSharePercent"
                    stroke="#0F172A"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: '#2DD4BF', strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <Link
            to="/sustainability/resources"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-white py-2.5 text-xs font-bold text-neutral-950 transition-colors hover:bg-neutral-200"
          >
            <span>Resource Simulator</span>
            <Plus className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* CONSOLIDATED RIGHT RAIL CARD: PRIORITY COUNTRIES & QUICK SHORTCUTS */}
        <div className="bento-card p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="inline-flex w-full rounded-full border border-neutral-200 bg-neutral-100/90 p-1">
              <button
                type="button"
                onClick={() => setRailTab('priorities')}
                className={`flex-1 rounded-full py-1.5 text-xs font-semibold transition-all ${
                  railTab === 'priorities'
                    ? 'bg-white text-neutral-950 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                Priorities
              </button>
              <button
                type="button"
                onClick={() => setRailTab('shortcuts')}
                className={`flex-1 rounded-full py-1.5 text-xs font-semibold transition-all ${
                  railTab === 'shortcuts'
                    ? 'bg-white text-neutral-950 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                Modules
              </button>
            </div>
          </div>

          {railTab === 'priorities' ? (
            <div className="space-y-3">
              {data.priorityHighlights.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-neutral-200/80 bg-neutral-50/90 p-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-neutral-100 font-mono text-[11px] font-bold text-neutral-950">
                      {item.iso3}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-neutral-950">
                        {item.countryName}
                      </p>
                      <p className="truncate text-[11px] text-neutral-600">
                        {item.category}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedCountry(
                        selectedCountry === item.iso3 ? 'ALL' : item.iso3
                      )
                    }
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                      selectedCountry === item.iso3
                        ? 'bg-neutral-950 text-white hover:bg-neutral-800'
                        : 'bg-white text-neutral-950 hover:bg-neutral-200'
                    }`}
                  >
                    {selectedCountry === item.iso3 ? 'Focused' : 'Focus'}
                  </button>
                </div>
              ))}
              <Link
                to="/intelligence/priorities"
                className="block pt-1 text-center text-xs font-semibold text-emerald-800 hover:underline"
              >
                View All Priority Signals â†’
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5 text-xs">
              <Link
                to="/intelligence/predictions"
                className="flex items-center justify-between rounded-xl border border-neutral-200/80 bg-neutral-50/90 p-3 transition-colors hover:bg-neutral-100"
              >
                <div className="flex items-center gap-2.5">
                  <BrainCircuit className="h-4 w-4 text-emerald-800" />
                  <span className="font-semibold text-neutral-950">Colab ML Forecasts</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-neutral-500" />
              </Link>
              <Link
                to="/intelligence/recommendations"
                className="flex items-center justify-between rounded-xl border border-neutral-200/80 bg-neutral-50/90 p-3 transition-colors hover:bg-neutral-100"
              >
                <div className="flex items-center gap-2.5">
                  <Globe2 className="h-4 w-4 text-emerald-800" />
                  <span className="font-semibold text-neutral-950">Policy Recommendations</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-neutral-500" />
              </Link>
              <Link
                to="/sustainability/materials"
                className="flex items-center justify-between rounded-xl border border-neutral-200/80 bg-neutral-50/90 p-3 transition-colors hover:bg-neutral-100"
              >
                <div className="flex items-center gap-2.5">
                  <Recycle className="h-4 w-4 text-emerald-800" />
                  <span className="font-semibold text-neutral-950">Reusable Textbooks</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-neutral-500" />
              </Link>
              <Link
                to="/sustainability/education"
                className="flex items-center justify-between rounded-xl border border-neutral-200/80 bg-neutral-50/90 p-3 transition-colors hover:bg-neutral-100"
              >
                <div className="flex items-center gap-2.5">
                  <Leaf className="h-4 w-4 text-emerald-800" />
                  <span className="font-semibold text-neutral-950">SDG 12.8.1 Readiness</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-neutral-500" />
              </Link>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}



