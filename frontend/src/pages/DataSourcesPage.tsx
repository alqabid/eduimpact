import { Database } from 'lucide-react';
import { PageHeader } from '../components/common';

const CORE_DATASETS = [
  {
    name: 'Out-of-School Population Dataset',
    indicators: 'Male, female, and total out-of-school population counts; formal education share.',
    measurement: 'Absolute headcounts (children/adolescents). Rates computed only with verified denominators.',
    status: 'Live Dataset',
  },
  {
    name: 'Gender Enrolment & Parity Dataset',
    indicators: 'Primary NER (F/M), Secondary NER (F/M), Tertiary GER (F/M).',
    measurement: 'Net Enrolment Rate (%) for primary/secondary; Gross Enrolment Ratio (%) for tertiary.',
    status: 'Live Dataset',
  },
  {
    name: 'Learning-Adjusted Years of Schooling (LAYS)',
    indicators: 'LAYS (years), Expected Years of Schooling, Harmonized Learning Quality Ratio.',
    measurement: 'Quality-adjusted years combining schooling quantity and learning assessment scores.',
    status: 'Live Dataset',
  },
  {
    name: 'Country Reference & Socio-Regional Metadata',
    indicators: 'ISO-3 codes, ISO numeric map keys, region classifications, income groups.',
    measurement: 'Standardized ISO 3166-1 country registry for cross-dataset joins.',
    status: 'Live Dataset',
  },
  {
    name: 'ND-GAIN Country Index (University of Notre Dame)',
    indicators: 'Climate Vulnerability (0–1) and Adaptation Readiness (0–1) across 1995–2024.',
    measurement: 'Joined by ISO-3 to education countries to compute climate-resilience urgency for SDG 12 targeting.',
    status: 'Live Dataset',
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
    module: 'SDG 12 Resource Planner',
    status: 'Scenario Model Active',
    notes: 'School-level inventory audits can plug directly into the planner; current allocations use transparent 3-year circular reuse assumptions.',
  },
  {
    name: 'UNESCO SDG 12.8.1 Global Reporting Dataset',
    module: 'Sustainability Education',
    status: 'Optional Future Feed',
    notes: 'Covers national policies, curricula, teacher education, and student assessments for ESD/GCED.',
  },
];

export function DataSourcesPage() {
  return (
    <div>
      <PageHeader
        title="Data Sources & Citations"
        description="Inventory of core education datasets, ND-GAIN climate resilience scores, and supplementary SDG 12 feeds."
        dataSourceType="REPORTED"
        badgeText="Reference Documentation"
      />

      <div className="bento-card animate-fade-up mb-6 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <Database className="h-4 w-4 text-[#0f2442]" />
          Core Education Datasets (Initial Scope)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {CORE_DATASETS.map((ds) => (
            <div key={ds.name} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-950">{ds.name}</h3>
                <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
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

      <div className="bento-card animate-fade-up mb-6 p-5 sm:p-6">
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
              <span className="shrink-0 self-start rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 sm:self-center">
                {ds.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
