import { ArrowRight } from 'lucide-react';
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
import { ErrorState, LoadingState } from '../components/common';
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

export function GlobalOverviewPage() {
  const { selectedCountry, setSelectedCountry, selectedYear, mockMode } = useFilters();

  const { data, loading, error, refetch } = useApiQuery(
    () => eduImpactApi.getOverview({ country: selectedCountry, year: selectedYear }),
    [selectedCountry, selectedYear, mockMode]
  );

  if (loading) return <LoadingState message="Loading global education atlas..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const { summary } = data;

  return (
    <div className="animate-fade-up space-y-14 pb-12">
      {/* 1. Centered Editorial Hero Header */}
      <section className="mx-auto max-w-2xl pt-2 text-center">
        <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
          Global Education &amp; SDG 12 Overview · {summary.referenceYear}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl sm:leading-[1.08]">
          Your Gateway to Global{' '}
          <span className="bg-gradient-to-r from-slate-900 via-slate-600 to-slate-400 bg-clip-text text-transparent">
            Education Intelligence
          </span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
          Track {summary.countriesAnalysed} countries across school access, learning quality
          (LAYS), gender parity, and SDG 12 resource efficiency.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/intelligence/priorities"
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
          >
            See Where to Act <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/sustainability/resources"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-900 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
          >
            Open SDG 12 Planner
          </Link>
        </div>
      </section>

      {/* 2. Open Two-Column Analytics & Priority Watchlist */}
      <section className="animate-fade-up stagger-1 grid grid-cols-1 items-start gap-8 border-t border-slate-200/80 pt-10 lg:grid-cols-12">
        {/* Left: Charts */}
        <div className="space-y-8 lg:col-span-7">
          <div>
            <div className="mb-3 flex items-end justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Longitudinal Access
                </p>
                <h2 className="text-xl font-bold tracking-tight text-slate-950">
                  Formal Education Share Trend
                </h2>
              </div>
              <Link
                to="/education/access"
                className="text-xs font-semibold text-slate-700 hover:text-slate-950"
              >
                Access Details →
              </Link>
            </div>
            <div className="h-56 w-full rounded-2xl border border-slate-200/70 bg-white/85 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data.formalEducationTrends}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid stroke="rgba(15,23,42,0.08)" vertical={false} />
                  <XAxis
                    dataKey="year"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={['dataMin - 2', 'dataMax + 2']}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip
                    formatter={(v) => [`${Number(v).toFixed(1)}%`, 'Formal Share']}
                    contentStyle={{
                      backgroundColor: 'rgba(255,255,255,0.97)',
                      borderColor: 'rgba(15,23,42,0.12)',
                      borderRadius: 12,
                      fontSize: 12,
                      color: '#0F172A',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#0F172A"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: '#0F172A' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-end justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Learning Quality
                </p>
                <h2 className="text-xl font-bold tracking-tight text-slate-950">
                  Top Learning-Adjusted Years (LAYS)
                </h2>
              </div>
              <Link
                to="/education/learning"
                className="text-xs font-semibold text-slate-700 hover:text-slate-950"
              >
                Explore LAYS →
              </Link>
            </div>
            <div className="h-56 w-full rounded-2xl border border-slate-200/70 bg-white/85 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.laysComparison.slice(0, 10)}>
                  <CartesianGrid stroke="rgba(15,23,42,0.08)" vertical={false} />
                  <XAxis
                    dataKey="iso3"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 14]}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                    unit="y"
                  />
                  <Tooltip
                    formatter={(v) => [formatYears(Number(v)), 'LAYS']}
                    contentStyle={{
                      backgroundColor: 'rgba(255,255,255,0.97)',
                      borderColor: 'rgba(15,23,42,0.12)',
                      borderRadius: 12,
                      fontSize: 12,
                      color: '#0F172A',
                    }}
                  />
                  <Bar dataKey="lays" fill="#0F172A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right: Priority Signals List */}
        <div className="lg:col-span-5">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                Priority Watchlist
              </p>
              <h2 className="text-xl font-bold tracking-tight text-slate-950">
                High-Need Countries
              </h2>
            </div>
            <Link
              to="/intelligence/priorities"
              className="text-xs font-semibold text-slate-700 hover:text-slate-950"
            >
              All Bottlenecks →
            </Link>
          </div>

          <div className="divide-y divide-slate-200/80 rounded-2xl border border-slate-200/80 bg-white/90 px-4">
            {data.priorityHighlights.slice(0, 6).map((item) => {
              const isFocused = selectedCountry === item.iso3;
              return (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-950">
                      {item.countryName}{' '}
                      <span className="font-mono text-xs font-normal text-slate-500">
                        {item.iso3}
                      </span>
                    </p>
                    <p className="truncate text-xs text-slate-600">{item.challengeTitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCountry(isFocused ? 'ALL' : item.iso3)}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      isFocused
                        ? 'bg-slate-950 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {isFocused ? 'Focused' : 'Focus'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Dedicated Story-Matched Pillar Cards */}
      <section className="animate-fade-up stagger-2 border-t border-slate-200/80 pt-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              Deep-Dive Modules
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
              Explore Each Analytical Pillar
            </h2>
          </div>
          <Link
            to="/info/data-sources"
            className="text-xs font-semibold text-slate-700 hover:text-slate-950"
          >
            Data Sources &amp; Citations →
          </Link>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          {[
            {
              image: '/images/edu-access.jpg',
              title: 'Education Access & OOSC',
              metric: formatCount(summary.totalOutOfSchoolPopulation, true),
              desc: 'Reported out-of-school headcounts and 200-year formal schooling expansion.',
              to: '/education/access',
              cta: 'Open Access',
            },
            {
              image: '/images/pillar-parity.jpg',
              title: 'Gender Parity & Retention',
              metric: `${formatRatio(summary.averagePrimaryGpi)} GPI`,
              desc: 'Primary & secondary net enrolment parity and transition drop-off proxy.',
              to: '/education/gender',
              cta: 'Open Parity',
            },
            {
              image: '/images/edu-learning.jpg',
              title: 'Learning Quality (LAYS)',
              metric: formatYears(summary.averageLays),
              desc: 'Learning-adjusted years of schooling compared against enrolment rates.',
              to: '/education/learning',
              cta: 'Open LAYS',
            },
          ].map((m) => (
            <Link
              key={m.title}
              to={m.to}
              className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_40px_-16px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div>
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={m.image}
                    alt={m.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/80 to-transparent"
                  />
                </div>
                <div className="relative z-10 -mt-3 px-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-950">{m.title}</h3>
                    <span className="font-mono-num shrink-0 text-sm font-bold text-slate-900">
                      {m.metric}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{m.desc}</p>
                </div>
              </div>
              <div className="px-6 pt-4 pb-6">
                <p className="text-xs font-semibold text-slate-950">{m.cta} →</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Full-Width Interactive World Atlas & Floating Stat Tiles */}
      <section className="animate-fade-up stagger-3 border-t border-slate-200/80 pt-10">
        <div className="mx-auto mb-6 max-w-xl text-center">
          <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            Interactive Geographic Atlas
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Inspect Every Country in Context
          </h2>
          <p className="mt-2 text-xs text-slate-600 sm:text-sm">
            Switch indicators above the map and click any territory to compare its access,
            learning quality, and gender parity.
          </p>
        </div>

        <GlobalEducationMap
          data={data.mapData}
          selectedCountryIso3={selectedCountry}
          onSelectCountry={setSelectedCountry}
          floatingStats={{
            left: {
              label: 'Out-of-School Population',
              value: formatCount(summary.totalOutOfSchoolPopulation, true),
              subtext: `Reported headcounts (${summary.referenceYear})`,
            },
            center: {
              label: 'Mean Learning-Adjusted Years',
              value: formatYears(summary.averageLays),
              subtext: `Primary GPI ${formatRatio(summary.averagePrimaryGpi)}`,
            },
            right: {
              label: 'Formal Education Share',
              value: formatPercent(summary.averageFormalEducationShare),
              subtext: `${summary.countriesAnalysed} countries analysed`,
            },
          }}
        />
      </section>
    </div>
  );
}
