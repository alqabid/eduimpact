import {
  ArrowLeft,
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
    icon: <Compass className="h-5 w-5 text-slate-900" />,
    title: 'Diagnose Real Bottlenecks',
    description:
      'Separates access gaps, secondary retention leaks, learning quality traps, and gender barriers so budgets target the true cause.',
    to: '/intelligence/priorities',
  },
  {
    icon: <GitBranch className="h-5 w-5 text-slate-900" />,
    title: 'Protect Primary Investments',
    description:
      'Pinpoints sharp primary-to-secondary enrolment drop-offs before six years of foundational schooling and materials go to waste.',
    to: '/education/retention',
  },
  {
    icon: <ShieldCheck className="h-5 w-5 text-slate-900" />,
    title: 'Climate-First Targeting',
    description:
      'Pairs education deficits with ND-GAIN climate vulnerability and readiness scores across 186 countries to guide climate curricula.',
    to: '/intelligence/priorities',
  },
  {
    icon: <Leaf className="h-5 w-5 text-slate-900" />,
    title: 'Cut Material Waste (SDG 12)',
    description:
      'Plans durable reusable learning kit and sustainability curriculum allocations with clear 3-year reuse and paper-saving assumptions.',
    to: '/sustainability/resources',
  },
];

const CAROUSEL_SLIDES = [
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
  {
    image: '/images/edu-parity.jpg',
    tag: '04 · Retention & Parity',
    title: 'Close Secondary Drop-offs & Gender Gaps',
    description:
      'Spot where girls or secondary-age learners exit schooling early so transition stipends and safe-access kits protect prior investment.',
    cta: 'View Retention Proxy',
    to: '/education/retention',
  },
];

export function HomePage() {
  const [quickQuery, setQuickQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [slideOffset, setSlideOffset] = useState(0);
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

  const visibleSlides = [0, 1, 2].map(
    (idx) => CAROUSEL_SLIDES[(slideOffset + idx) % CAROUSEL_SLIDES.length]
  );

  const cycleSlides = (dir: 'prev' | 'next') => {
    setSlideOffset((prev) =>
      dir === 'next'
        ? (prev + 1) % CAROUSEL_SLIDES.length
        : (prev - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length
    );
  };

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#0F172A]">
      {/* Soft, high-legibility ambient pastel wash (shared seamlessly with cockpit) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="animate-float-slow absolute -top-40 right-[-8%] h-[580px] w-[580px] rounded-full opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(196,181,253,0.42) 0%, rgba(186,230,253,0.28) 50%, rgba(250,250,252,0) 76%)',
          }}
        />
        <div
          className="absolute top-[34%] -left-40 h-[460px] w-[460px] rounded-full opacity-45 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(203,213,225,0.42) 0%, rgba(250,250,252,0) 72%)',
          }}
        />
      </div>

      {/* Clean Top Navigation */}
      <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-2.5">
          <EduImpactLogo variant="dark" className="h-7 w-auto sm:h-8" />
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <Link to="/" className="font-semibold text-slate-950">
            Home
          </Link>
          <Link to="/overview" className="transition hover:text-slate-950">
            Global Overview
          </Link>
          <Link to="/intelligence/priorities" className="transition hover:text-slate-950">
            Where to Act
          </Link>
          <Link to="/sustainability/resources" className="transition hover:text-slate-950">
            SDG 12 Planner
          </Link>
          <Link to="/info/methodology" className="transition hover:text-slate-950">
            Methodology
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/overview"
            className="rounded-full border border-slate-900 bg-slate-950 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
          >
            Open Cockpit
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="rounded-xl border border-slate-200 bg-white p-2 text-slate-900 md:hidden"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {mobileMenuOpen && (
        <div className="relative z-20 mx-6 mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-md md:hidden">
          <div className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            <Link to="/overview" className="rounded-lg px-3 py-2 hover:bg-slate-100">
              Global Overview
            </Link>
            <Link
              to="/intelligence/priorities"
              className="rounded-lg px-3 py-2 hover:bg-slate-100"
            >
              Where to Act
            </Link>
            <Link
              to="/sustainability/resources"
              className="rounded-lg px-3 py-2 hover:bg-slate-100"
            >
              SDG 12 Planner
            </Link>
            <Link to="/info/methodology" className="rounded-lg px-3 py-2 hover:bg-slate-100">
              Methodology
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section: Magic-Cut Subject Directly on Website Background */}
      <main className="relative z-10 mx-auto max-w-6xl px-6 pt-4 pb-20">
        <section className="relative grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="animate-fade-up pb-8 lg:col-span-7 lg:pb-16">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-slate-900" />
              SDG 4 Education Quality &amp; SDG 12 Resource Efficiency
            </div>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.07]">
              Turn Global Education{' '}
              <span className="bg-gradient-to-r from-slate-900 via-slate-600 to-slate-400 bg-clip-text text-transparent">
                Data into Sustainable Action
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Access alone isn&apos;t enough. EduImpact pinpoints where students drop out or attend
              without learning, pairs those gaps with climate vulnerability, and directs reusable
              learning materials where they prevent the most waste.
            </p>

            {/* Pill Search + Action Bar */}
            <form
              onSubmit={handleQuickExplore}
              className="mt-7 flex max-w-md items-center rounded-full border border-slate-200 bg-white p-1.5 shadow-sm"
            >
              <Search className="ml-3 h-4 w-4 shrink-0 text-slate-500" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Jump to priorities or explore all countries..."
                className="w-full bg-transparent px-3 py-1.5 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            {/* High-Contrast Grounded Telemetry Strip */}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <Globe2 className="h-3.5 w-3.5 text-slate-900" />
                <strong className="text-slate-950">204</strong> Countries Analysed
              </span>
              <span className="flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5 text-slate-900" />
                <strong className="text-slate-950">73,321</strong> Live Observations
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-slate-900" />
                <strong className="text-slate-950">186</strong> ND-GAIN Climate Profiles
              </span>
            </div>
          </div>

          {/* Right: Borderless, Shadowless Magic-Cut Portrait Standing Directly on Website Canvas */}
          <div className="animate-fade-up stagger-1 relative flex flex-col items-center lg:col-span-5 lg:items-end">
            <div className="relative w-full max-w-[410px]">
              <img
                src="/hero-educator-cutout.png"
                alt="Educator holding an EduImpact analytics tablet"
                className="relative z-10 mx-auto block h-auto w-full select-none object-contain"
              />
              {/* Soft White Fade Merging Cutout Base Seamlessly Into Card Below */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 bg-gradient-to-t from-[#FAFAFC] via-[#FAFAFC]/85 to-transparent"
              />
            </div>

            {/* Clean Message Strip Directly Below Cutout (No Covering Face/Body) */}
            <div className="relative z-30 -mt-5 w-full max-w-[430px] rounded-2xl border border-slate-200/90 bg-white/95 px-5 py-3.5 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.12)] backdrop-blur-md">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-950">
                  Matched Bottleneck Intelligence
                </span>
                <span className="rounded-full border border-emerald-800/20 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
                  Live PostgreSQL
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Every country is matched to its primary need—Access, Retention, Quality, or
                Gender—before allocating reusable kits.
              </p>
            </div>
          </div>
        </section>

        {/* Floating White Advantages Card Blending Seamlessly Below Hero */}
        <section className="bento-card animate-fade-up stagger-2 mt-6 p-8 sm:p-10">
          <div className="grid grid-cols-1 gap-6 border-b border-slate-100 pb-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                • Why EduImpact
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Essential Tools for Smarter Education &amp; SDG 12 Impact
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-slate-600">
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
                className="group rounded-2xl border border-slate-200/70 bg-slate-50/70 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-2xs transition group-hover:scale-105">
                  {item.icon}
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-950">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Staggered Soft-Fade Editorial Showcase Matching Uploaded Reference */}
        <section className="animate-fade-up stagger-3 mt-20">
          <div className="mx-auto mb-12 max-w-xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              From Diagnosis to{' '}
              <span className="block sm:inline">Resource Plan!</span>
            </h2>
            <p className="mt-2.5 text-sm text-slate-600">
              Transformative education &amp; SDG 12 insights across every stage of the workflow
            </p>
          </div>

          <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-3">
            {visibleSlides.map((card, index) => {
              const isCenter = index === 1;
              return (
                <Link
                  key={card.title}
                  to={card.to}
                  className={`group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_20px_50px_-15px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_60px_-15px_rgba(15,23,42,0.14)] ${
                    isCenter ? 'md:-translate-y-5' : ''
                  }`}
                >
                  {/* Top natural photograph dissolving smoothly into pure white */}
                  <div className={`relative overflow-hidden ${isCenter ? 'h-60' : 'h-52'}`}>
                    <img
                      src={card.image}
                      alt={card.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white via-white/85 to-transparent"
                    />
                  </div>

                  {/* Clean white editorial body */}
                  <div className="relative z-10 -mt-3 px-6 pb-6">
                    <span className="text-lg font-extrabold tracking-tight text-slate-950">
                      {card.tag.split('·')[0].trim()}
                    </span>
                    <h3 className="mt-1 text-base font-bold tracking-tight text-slate-950">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {card.description}
                    </p>
                    <p className="mt-5 text-right text-xs font-medium text-slate-500 transition group-hover:text-slate-950">
                      — {card.cta}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Minimal centered carousel controls */}
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => cycleSlides('prev')}
              aria-label="Previous slide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-2xs transition hover:border-slate-400 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5">
              {CAROUSEL_SLIDES.map((s, idx) => (
                <button
                  key={s.tag}
                  type="button"
                  onClick={() => setSlideOffset(idx)}
                  aria-label={`Show ${s.title}`}
                  className={`h-2 rounded-full transition-all ${
                    slideOffset === idx ? 'w-6 bg-slate-950' : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => cycleSlides('next')}
              aria-label="Next slide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-2xs transition hover:border-slate-400 hover:bg-slate-50"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Minimal High-Contrast Footer */}
        <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-8 text-xs text-slate-600">
          <p>
            EduImpact · Built on reported education datasets, ND-GAIN climate scores, and explicitly
            labeled proxies &amp; forecasts.
          </p>
          <div className="flex items-center gap-5 font-semibold text-slate-800">
            <Link to="/info/data-sources" className="hover:text-slate-950">
              Data Sources
            </Link>
            <Link to="/info/methodology" className="hover:text-slate-950">
              Methodology
            </Link>
            <Link to="/intelligence/predictions" className="hover:text-slate-950">
              AI Predictions
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
