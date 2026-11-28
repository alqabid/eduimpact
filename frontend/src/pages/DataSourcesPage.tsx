import { CheckCircle2, Clock, Database } from 'lucide-react';
import { PageHeader } from '../components/common';

const CORE_DATASETS = [
  {
    name: 'Out-of-School Population Dataset',
    indicators: 'Male, female, and total out-of-school population counts; formal education share.',
    measurement: 'Absolute headcounts (children/adolescents). Rates computed only with verified denominators.',
    status: 'Core Schema Ready',
  },
  {
    name: 'Gender Enrolment & Parity Dataset',
    indicators: 'Primary NER (F/M), Secondary NER (F/M), Tertiary GER (F/M).',
    measurement: 'Net Enrolment Rate (%) for primary/secondary; Gross Enrolment Ratio (%) for tertiary.',
    status: 'Core Schema Ready',
  },
  {
    name: 'Learning-Adjusted Years of Schooling (LAYS)',
    indicators: 'LAYS (years), Expected Years of Schooling, Harmonized Learning Quality Ratio.',
    measurement: 'Quality-adjusted years combining schooling quantity and learning assessment scores.',
    status: 'Core Schema Ready',
  },
  {
    name: 'Country Reference & Socio-Regional Metadata',
    indicators: 'ISO-3 codes, ISO numeric map keys, region classifications, income groups.',
    measurement: 'Standardized ISO 3166-1 country registry for cross-dataset joins.',
    status: 'Core Schema Ready',
  },
  {
    name: 'ND-GAIN Country Index (University of Notre Dame)',
    indicators: 'Climate Vulnerability (0–1) and Adaptation Readiness (0–1) across 1995–2024.',
    measurement: 'Joined by ISO-3 to education countries to compute climate-resilience urgency for SDG 12 targeting.',
    status: 'Integrated Live',
  },
];

const SUPPLEMENTARY_DATASETS = [
  {
    name: 'Completion, Transition & Dropout Dataset',
    module: 'Retention Analysis',
    status: 'Proxy Active (NER Drop-off)',
    notes: 'Cohort completion/dropout telemetry is not yet ingested; EduImpact transparently surfaces a Primary-to-Secondary NER drop-off proxy in the interim.',
  },
  {
    name: 'School Resource & Textbook Inventory Feed',
    module: 'Sustainable Resource Allocation (SDG 12)',
    status: 'Simulated Demo Active',
    notes: 'Requires school-level reusable textbook counts, condition ratings, and demand deficits.',
  },
  {
    name: 'UNESCO SDG 12.8.1 Global Reporting Dataset',
    module: 'Sustainability Education',
    status: 'Pending Integration',
    notes: 'Covers national policies, curricula, teacher education, and student assessments for ESD/GCED.',
  },
];

export function DataSourcesPage() {
  return (
    <div>
      <PageHeader
        title="Data Sources & Architecture"
        description="Inventory of core education datasets, supplementary SDG 12 feeds, and FastAPI backend integration contracts."
        dataSourceType="REPORTED"
        badgeText="Reference Documentation"
      />

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <Database className="h-4 w-4 text-[#0f2442]" />
          Core Education Datasets (Initial Scope)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {CORE_DATASETS.map((ds) => (
            <div key={ds.name} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">{ds.name}</h3>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  {ds.status}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-600">
                <strong className="text-slate-700">Indicators:</strong> {ds.indicators}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                <strong className="text-slate-700">Measurement:</strong> {ds.measurement}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">
          Supplementary Datasets (Extensible Modules)
        </h2>
        <div className="mt-4 space-y-3">
          {SUPPLEMENTARY_DATASETS.map((ds) => (
            <div
              key={ds.name}
              className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{ds.name}</h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Module: <span className="font-medium text-slate-800">{ds.module}</span> — {ds.notes}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 self-start rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 sm:self-center">
                <Clock className="h-3 w-3" />
                {ds.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">
          FastAPI Backend REST API Contract
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Configured via <code className="rounded bg-slate-100 px-1 py-0.5">VITE_API_BASE_URL</code>
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2 font-mono text-xs sm:grid-cols-2 lg:grid-cols-3">
          {[
            'GET /api/v1/overview',
            'GET /api/v1/countries',
            'GET /api/v1/education/access',
            'GET /api/v1/education/gender',
            'GET /api/v1/education/learning',
            'GET /api/v1/education/retention',
            'POST /api/v1/predictions/out-of-school',
            'GET /api/v1/recommendations',
            'GET /api/v1/resources',
            'POST /api/v1/resources/allocation',
            'GET /api/v1/sustainability',
          ].map((endpoint) => (
            <div
              key={endpoint}
              className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-slate-700"
            >
              {endpoint}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
