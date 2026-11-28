import {
  Activity,
  Award,
  BarChart3,
  BrainCircuit,
  Database,
  GitBranch,
  Globe2,
  Home,
  Leaf,
  Lightbulb,
  Menu,
  Plus,
  RotateCcw,
  Scale,
  Search,
  Server,
  Target,
  Users,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { EduImpactLogo } from '../components/common';
import { useFilters } from '../context/FilterContext';

interface RailItem {
  label: string;
  to: string;
  matchPrefixes?: string[];
  icon: React.ReactNode;
}

const RAIL_ITEMS: RailItem[] = [
  { label: 'Home', to: '/', icon: <Home className="h-4 w-4" /> },
  {
    label: 'Global Overview',
    to: '/overview',
    matchPrefixes: ['/overview'],
    icon: <Globe2 className="h-4 w-4" />,
  },
  {
    label: 'Education Analytics',
    to: '/education/access',
    matchPrefixes: ['/education/'],
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: 'Forecasts & Priorities',
    to: '/intelligence/predictions',
    matchPrefixes: ['/intelligence/'],
    icon: <BrainCircuit className="h-4 w-4" />,
  },
  {
    label: 'SDG 12 Sustainability',
    to: '/sustainability/resources',
    matchPrefixes: ['/sustainability/'],
    icon: <Leaf className="h-4 w-4" />,
  },
  {
    label: 'Data & Methodology',
    to: '/info/data-sources',
    matchPrefixes: ['/info/'],
    icon: <Database className="h-4 w-4" />,
  },
];

interface SubNavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

const SECTION_SUBNAVS: { prefix: string; title: string; items: SubNavItem[] }[] = [
  {
    prefix: '/education/',
    title: 'Education',
    items: [
      { label: 'Access', to: '/education/access', icon: <Users className="h-3.5 w-3.5" /> },
      { label: 'Gender Parity', to: '/education/gender', icon: <Scale className="h-3.5 w-3.5" /> },
      { label: 'Learning (LAYS)', to: '/education/learning', icon: <Award className="h-3.5 w-3.5" /> },
      { label: 'Retention', to: '/education/retention', icon: <GitBranch className="h-3.5 w-3.5" /> },
    ],
  },
  {
    prefix: '/intelligence/',
    title: 'Intelligence',
    items: [
      { label: 'AI Predictions', to: '/intelligence/predictions', icon: <BrainCircuit className="h-3.5 w-3.5" /> },
      { label: 'Where to Act', to: '/intelligence/priorities', icon: <Target className="h-3.5 w-3.5" /> },
      { label: 'Recommendations', to: '/intelligence/recommendations', icon: <Lightbulb className="h-3.5 w-3.5" /> },
    ],
  },
  {
    prefix: '/sustainability/',
    title: 'SDG 12',
    items: [
      { label: 'SDG 12 Planner', to: '/sustainability/resources', icon: <BarChart3 className="h-3.5 w-3.5" /> },
    ],
  },
  {
    prefix: '/info/',
    title: 'Reference',
    items: [
      { label: 'Data Sources', to: '/info/data-sources', icon: <Database className="h-3.5 w-3.5" /> },
      { label: 'Methodology', to: '/info/methodology', icon: <Award className="h-3.5 w-3.5" /> },
    ],
  },
];

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const {
    selectedCountry,
    setSelectedCountry,
    selectedYear,
    setSelectedYear,
    availableYears,
    countries,
    mockMode,
    toggleMockMode,
    resetFilters,
  } = useFilters();

  const activeSection = useMemo(
    () => SECTION_SUBNAVS.find((s) => location.pathname.startsWith(s.prefix)) ?? null,
    [location.pathname]
  );

  const sortedCountries = useMemo(
    () => [...countries].sort((a, b) => a.name.localeCompare(b.name)),
    [countries]
  );

  const selectedCountryObj = useMemo(
    () => countries.find((c) => c.iso3 === selectedCountry) ?? null,
    [countries, selectedCountry]
  );

  const matchingCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return sortedCountries
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.iso3.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchQuery, sortedCountries]);

  const handleSelectSearchCountry = (iso3: string) => {
    setSelectedCountry(iso3);
    setSearchQuery('');
  };

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-white">
      {/* Fixed Full-Width Top Header: Spacious Logo on Left + Contextual Controls */}
      <header className="z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-100 bg-white px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="shrink-0 rounded-full border border-slate-200 p-2 text-slate-700 lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          {/* Spacious, Unclipped Official EduImpact Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center transition-opacity hover:opacity-85"
            title="EduImpact Home"
          >
            <EduImpactLogo variant="dark" className="h-7 w-auto sm:h-8" />
          </Link>

          <span className="hidden h-6 w-px bg-slate-200 md:inline-block" />

          {activeSection ? (
            <div className="hidden items-center gap-1.5 overflow-x-auto md:flex">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {activeSection.title}
              </span>
              <span className="text-slate-300">/</span>
              {activeSection.items.map((sub) => (
                <NavLink
                  key={sub.to}
                  to={sub.to}
                  className={({ isActive }) =>
                    `inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-neutral-950/90 text-white shadow-md shadow-black/15 backdrop-blur-md'
                        : 'bg-[#F5F5F7] text-neutral-600 hover:bg-neutral-200/70 hover:text-neutral-950'
                    }`
                  }
                >
                  {sub.icon}
                  <span>{sub.label}</span>
                </NavLink>
              ))}
            </div>
          ) : (
            <span className="hidden rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-semibold text-neutral-500 md:inline-block">
              Global Education & SDG 12 Cockpit
            </span>
          )}
        </div>

        {/* Right: Search + Global Country/Year + API Mode Pill */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Country Quick Search */}
          <div className="relative hidden xl:block">
            <div className="flex items-center gap-2 rounded-full border border-neutral-200 bg-[#F5F5F7] px-3 py-1.5 transition-colors focus-within:border-neutral-900 focus-within:bg-white">
              <Search className="h-3.5 w-3.5 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find country..."
                className="w-32 bg-transparent text-xs text-neutral-950 placeholder-neutral-400 focus:outline-none"
              />
            </div>
            {matchingCountries.length > 0 && (
              <div className="absolute right-0 top-full z-50 mt-1.5 w-56 rounded-2xl border border-neutral-200 bg-white/95 p-1.5 shadow-xl backdrop-blur-md">
                {matchingCountries.map((c) => (
                  <button
                    key={c.iso3}
                    type="button"
                    onClick={() => handleSelectSearchCountry(c.iso3)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-[#F5F5F7]"
                  >
                    <span className="font-semibold text-neutral-950">{c.name}</span>
                    <span className="font-mono text-[10px] text-neutral-400">{c.iso3}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Country & Year Selector Pill */}
          <div className="flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs">
            <select
              aria-label="Country Filter"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="max-w-[125px] truncate bg-transparent font-semibold text-neutral-950 focus:outline-none"
            >
              <option value="ALL">All Countries</option>
              {sortedCountries.map((c) => (
                <option key={c.iso3} value={c.iso3}>
                  {c.name} ({c.iso3})
                </option>
              ))}
            </select>
            <span className="h-3.5 w-px bg-neutral-200" />
            <select
              aria-label="Year Filter"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-transparent font-mono font-semibold text-neutral-950 focus:outline-none"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            {(selectedCountry !== 'ALL' || selectedYear !== 2020) && (
              <button
                type="button"
                onClick={resetFilters}
                title="Reset filters"
                className="rounded-full p-0.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-950"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Glassy Black Primary Action Pill */}
          <button
            type="button"
            onClick={() => toggleMockMode(!mockMode)}
            title={
              mockMode
                ? 'Demonstration Sample Mode. Click to switch to Live FastAPI.'
                : 'FastAPI Live Mode. Click to switch to Demo Mode.'
            }
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-white shadow-md backdrop-blur-md transition-all ${
              mockMode
                ? 'bg-neutral-950/90 shadow-black/15 hover:bg-neutral-900'
                : 'bg-teal-800/95 shadow-teal-900/20 hover:bg-teal-900'
            }`}
          >
            {mockMode ? (
              <>
                <Activity className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Demo API</span>
              </>
            ) : (
              <>
                <Server className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">FastAPI Live</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="shrink-0 border-b border-slate-200 bg-white p-4 lg:hidden">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {RAIL_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl bg-[#F2F5FA] px-3 py-2 text-xs font-semibold text-[#131824]"
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Body: Fixed Left Icon Rail + Scrollable Workspace Canvas */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Fixed Left Slim Icon Rail (Desktop) */}
        <aside className="hidden h-full w-[76px] shrink-0 flex-col items-center justify-between border-r border-neutral-100 bg-white py-5 lg:flex">
          <nav
            aria-label="Primary Workspace Rail"
            className="flex w-full flex-col items-center gap-2.5"
          >
            {RAIL_ITEMS.map((item) => {
              const isActive = item.matchPrefixes
                ? item.matchPrefixes.some((p) => location.pathname.startsWith(p))
                : location.pathname === '/';

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  aria-label={item.label}
                  className={`group relative flex h-11 w-full items-center justify-center transition-all ${
                    isActive ? 'text-white' : 'text-neutral-400 hover:text-neutral-950'
                  }`}
                >
                  {isActive && (
                    <span className="absolute right-0 h-11 w-14 rounded-l-full bg-[#F5F5F7]" />
                  )}
                  <span
                    className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full transition-all ${
                      isActive
                        ? 'bg-neutral-950/90 text-white shadow-lg shadow-black/25 backdrop-blur-md'
                        : 'group-hover:bg-neutral-100'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="pointer-events-none absolute left-full z-50 ml-2 whitespace-nowrap rounded-lg bg-neutral-950/95 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-lg backdrop-blur-md transition-opacity group-hover:opacity-100">
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </nav>

          {/* Bottom: Quick Simulator Action */}
          <button
            type="button"
            onClick={() => navigate('/sustainability/resources')}
            title="Resource Allocation Simulator"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F7] text-neutral-900 transition-colors hover:bg-neutral-950 hover:text-white"
          >
            <Plus className="h-4 w-4" />
          </button>
        </aside>

        {/* Scrollable Workspace Canvas with Unified Soft Editorial Pastel Backdrop */}
        <main className="relative flex-1 overflow-y-auto bg-[#FAFAFC] p-4 sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          >
            <div
              className="animate-float-slow absolute -top-32 right-[-8%] h-[520px] w-[520px] rounded-full opacity-55 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(216,180,254,0.40) 0%, rgba(167,243,208,0.28) 48%, rgba(250,250,252,0) 75%)',
              }}
            />
            <div
              className="absolute bottom-[-10%] left-[8%] h-[440px] w-[440px] rounded-full opacity-45 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(191,219,254,0.38) 0%, rgba(250,250,252,0) 72%)',
              }}
            />
          </div>

          <div className="relative z-10 mx-auto max-w-6xl">
            {selectedCountryObj && (
              <div className="mb-4 flex items-center justify-between rounded-2xl border border-white/80 bg-white/85 px-4 py-2 text-xs shadow-md backdrop-blur-md">
                <span className="font-medium text-neutral-800">
                  Focused Country:{' '}
                  <strong className="text-neutral-950">
                    {selectedCountryObj.name} ({selectedCountryObj.iso3})
                  </strong>{' '}
                  · {selectedCountryObj.region} · {selectedYear}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCountry('ALL')}
                  className="inline-flex items-center gap-1 rounded-full bg-neutral-950/90 px-3 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-neutral-800"
                >
                  Clear Filter <X className="h-3 w-3" />
                </button>
              </div>
            )}
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
