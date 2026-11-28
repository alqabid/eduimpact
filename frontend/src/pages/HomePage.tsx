import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Compass,
  GitBranch,
  Globe2,
  Leaf,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EduImpactLogo } from '../components/common';

const ADVANTAGES = [
  {
    icon: <Compass className="h-5 w-5 text-neutral-900" />,
    title: 'Diagnose Real Bottlenecks',
    description:
      'Separates access gaps, secondary retention leaks, learning quality traps, and gender barriers so budgets target the true cause.',
    to: '/intelligence/priorities',
  },
  {
    icon: <GitBranch className="h-5 w-5 text-neutral-900" />,
    title: 'Protect Primary Investments',
    description:
      'Pinpoints sharp primary-to-secondary enrolment drop-offs before six years of foundational schooling and materials go to waste.',
    to: '/education/retention',
  },
  {
    icon: <ShieldCheck className="h-5 w-5 text-neutral-900" />,
    title: 'Climate-First Targeting',
    description:
      'Pairs education deficits with ND-GAIN climate vulnerability and readiness scores across 186 countries to guide climate curricula.',
    to: '/intelligence/priorities',
  },
  {
    icon: <Leaf className="h-5 w-5 text-neutral-900" />,
    title: 'Cut Material Waste (SDG 12)',
    description:
      'Plans durable reusable learning kit and sustainability curriculum allocations with clear 3-year reuse and paper-saving assumptions.',
    to: '/sustainability/resources',
  },
];

const JOURNEY_CARDS = [
  {
    image: '/images/edu-access.jpg',
    tag: '01 · Global Context',
    title: '200 Years of Access — and What Comes Next',
    description:
      'Explore how formal schooling expanded from under 20% to over 80% globally, and where out-of-school populations remain concentrated.',
    cta: 'Open Global Overview',
    to: '/overview',
  },
  {
    image: '/images/edu-learning.jpg',
    tag: '02 · Matched Intelligence',
    title: 'Match Each Country to the Right Intervention',
    description:
      'Stop sending identical solutions everywhere. See whether a country needs bridge access, transition support, or classroom pedagogy.',
    cta: 'See Where to Act',
    to: '/intelligence/priorities',
  },
  {
    image: '/images/edu-sdg12.jpg',
    tag: '03 · SDG 12 Planner',
    title: 'Allocate Reusable Kits & Climate Curricula',
    description:
      'Model how many students a fixed pool of reusable learning kits can reach and how many single-use textbook sets it avoids.',
    cta: 'Launch SDG 12 Planner',
    to: '/sustainability/resources',
  },
];

export function HomePage() {
  const [quickQuery, setQuickQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleQuickExplore = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    if (!q) {
      navigate('/overview');
      return;
    }
    navigate(`/intelligence/priorities?search=${encodeURIComponent(q)}`);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#0F172A]">
      {/* Subtle organic pastel ambient wash matching soft editorial UI */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -top-40 right-[-10%] h-[580px] w-[580px] rounded-full opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(216,180,254,0.42) 0%, rgba(167,243,208,0.28) 48%, rgba(250,250,252,0) 75%)',
          }}
        />
        <div
          className="absolute top-[30%] -left-40 h-[460px] w-[460px] rounded-full opacity-40 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(191,219,254,0.4) 0%, rgba(250,250,252,0) 72%)',
          }}
        />
      </div>

      {/* Clean Top Navigation */}
      <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-2.5">
          <EduImpactLogo variant="dark" className="h-7 w-auto sm:h-8" />
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-neutral-600 md:flex">
          <Link to="/" className="text-neutral-950">
            Home
          </Link>
          <Link to="/overview" className="transition hover:text-neutral-950">
            Global Overview
          </Link>
          <Link to="/intelligence/priorities" className="transition hover:text-neutral-950">
            Where to Act
          </Link>
          <Link to="/sustainability/resources" className="transition hover:text-neutral-950">
            SDG 12 Planner
          </Link>
          <Link to="/info/methodology" className="transition hover:text-neutral-950">
            Methodology
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/overview"
            className="rounded-full border border-neutral-300 bg-white/80 px-5 py-2 text-sm font-semibold text-neutral-900 shadow-2xs transition hover:border-neutral-900 hover:bg-neutral-950 hover:text-white"
          >
            Open Cockpit
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="rounded-xl border border-neutral-200 bg-white p-2 text-neutral-800 md:hidden"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {mobileMenuOpen && (
        <div className="relative z-20 mx-6 mb-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-md md:hidden">
          <div className="flex flex-col gap-2 text-sm font-medium text-neutral-700">
            <Link to="/overview" className="rounded-lg px-3 py-2 hover:bg-neutral-100">
              Global Overview
            </Link>
            <Link
              to="/intelligence/priorities"
              className="rounded-lg px-3 py-2 hover:bg-neutral-100"
            >
              Where to Act
            </Link>
            <Link
              to="/sustainability/resources"
              className="rounded-lg px-3 py-2 hover:bg-neutral-100"
            >
              SDG 12 Planner
            </Link>
            <Link to="/info/methodology" className="rounded-lg px-3 py-2 hover:bg-neutral-100">
              Methodology
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <main className="relative z-10 mx-auto max-w-6xl px-6 pt-6 pb-20">
        <section className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-neutral-700 shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              SDG 4 Education Quality &amp; SDG 12 Resource Efficiency
            </div>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-neutral-950 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
              Turn Global Education{' '}
              <span className="bg-gradient-to-r from-neutral-900 via-neutral-600 to-neutral-400 bg-clip-text text-transparent">
                Data into Sustainable Action
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
              Access alone isn&apos;t enough. EduImpact pinpoints where students drop out or attend
              without learning, pairs those gaps with climate vulnerability, and directs reusable
              learning materials where they prevent the most waste.
            </p>

            {/* Quick-jump pill bar matching reference */}
            <form
              onSubmit={handleQuickExplore}
              className="mt-7 flex max-w-md items-center rounded-full border border-neutral-200 bg-white p-1.5 shadow-sm"
            >
              <Search className="ml-3 h-4 w-4 shrink-0 text-neutral-400" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Jump to priorities or explore all countries..."
                className="w-full bg-transparent px-3 py-1.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800"
              >
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            {/* Grounded telemetry strip */}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-neutral-500">
              <span className="flex items-center gap-1.5">
                <Globe2 className="h-3.5 w-3.5 text-emerald-600" />
                <strong className="text-neutral-900">204</strong> Countries Analysed
              </span>
              <span className="flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5 text-neutral-700" />
                <strong className="text-neutral-900">73,321</strong> Live Observations
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-violet-600" />
                <strong className="text-neutral-900">186</strong> ND-GAIN Climate Profiles
              </span>
            </div>
          </div>

          {/* Right: Natural editorial photograph */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-neutral-200/80 bg-white p-2.5 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)]">
              <img
                src="/hero-eduimpact.jpg"
                alt="Educator reviewing global education and sustainability analytics in a sunlit library"
                className="h-[360px] w-full rounded-2xl object-cover sm:h-[420px]"
              />
              <div className="absolute right-6 bottom-6 left-6 rounded-2xl border border-white/60 bg-white/90 p-4 shadow-lg backdrop-blur-md">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-neutral-900">
                    Matched Bottleneck Intelligence
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                    Live PostgreSQL
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-600">
                  Every country is matched to its primary need—Access, Retention, Quality, or
                  Gender—before allocating reusable kits.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Floating White Features / Advantages Card (Reference Centerpiece) */}
        <section className="mt-14 rounded-3xl border border-neutral-200/80 bg-white/95 p-8 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.08)] sm:p-10">
          <div className="grid grid-cols-1 gap-6 border-b border-neutral-100 pb-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                • Why EduImpact
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
                Essential Tools for Smarter Education &amp; SDG 12 Impact
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-neutral-600">
                Sending the same educational supplies everywhere wastes funding and paper. EduImpact
                turns four global education datasets and ND-GAIN climate scores into clear,
                explainable decisions.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ADVANTAGES.map((item) => (
              <Link
                key={item.title}
                to={item.to}
                className="group rounded-2xl border border-neutral-100 bg-neutral-50/60 p-5 transition hover:border-neutral-300 hover:bg-white hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white shadow-2xs transition group-hover:scale-105">
                  {item.icon}
                </div>
                <h3 className="mt-4 text-base font-semibold text-neutral-950">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                  {item.description}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Natural Photography Story Cards */}
        <section className="mt-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                • Guided Workflow
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-neutral-950">
                From Diagnosis to Resource Plan in Three Steps
              </h2>
            </div>
            <Link
              to="/overview"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-900 hover:underline"
            >
              Explore all analytics <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {JOURNEY_CARDS.map((card) => (
              <Link
                key={card.title}
                to={card.to}
                className="group overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="h-48 overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <span className="text-[11px] font-semibold tracking-wider text-emerald-700 uppercase">
                    {card.tag}
                  </span>
                  <h3 className="mt-1.5 text-lg font-bold tracking-tight text-neutral-950">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                    {card.description}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-900">
                    {card.cta}
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Minimal Footer */}
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-8 text-xs text-neutral-500">
          <p>
            EduImpact · Built on reported education datasets, ND-GAIN climate scores, and explicitly
            labeled proxies &amp; forecasts.
          </p>
          <div className="flex items-center gap-5 font-medium text-neutral-700">
            <Link to="/info/data-sources" className="hover:text-neutral-950">
              Data Sources
            </Link>
            <Link to="/info/methodology" className="hover:text-neutral-950">
              Methodology
            </Link>
            <Link to="/intelligence/predictions" className="hover:text-neutral-950">
              AI Predictions
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
