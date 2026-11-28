import { FileText } from 'lucide-react';
import { PageHeader } from '../components/common';

const METHODOLOGY_SECTIONS = [
  {
    title: '1. Out-of-School Population: Counts vs. Rates',
    body: 'Out-of-school figures in the initial dataset represent absolute headcounts (number of children/adolescents outside formal schooling). EduImpact never labels headcounts as percentages. An out-of-school rate (%) is only computed when a verified school-age population denominator is supplied for that country and reporting year.',
  },
  {
    title: '2. Gender Gap & Gender Parity Index (GPI)',
    body: 'Gender Gap is computed as Female Enrolment minus Male Enrolment (expressed in percentage points, pp), where negative values indicate female under-enrolment. Gender Parity Index (GPI) is computed as Female ÷ Male. Following international standards, a GPI between 0.97 and 1.03 indicates gender parity.',
  },
  {
    title: '3. Net Enrolment Rate (NER) vs. Gross Enrolment Ratio (GER)',
    body: 'Primary and secondary indicators use Net Enrolment Rate (NER), which measures participation strictly within the official age group (bounded 0–100%). Tertiary education uses Gross Enrolment Ratio (GER), which divides total tertiary enrolment of any age by the 5-year post-secondary population and can exceed 100%. These metrics are never mixed or averaged.',
  },
  {
    title: '4. Learning-Adjusted Years of Schooling (LAYS)',
    body: 'LAYS combines quantity of schooling (Expected Years of Schooling) with quality of learning (derived from harmonized international and regional learning assessments). School attendance alone does not guarantee foundational literacy or numeracy.',
  },
  {
    title: '5. AI Forecasting & Statistical Vulnerability Scoring',
    body: 'Machine learning forecasts (trained externally in Google Colab and served via FastAPI) are always visually separated from historical reported statistics using dashed lines and uncertainty intervals. Education Vulnerability Analysis uses a transparent deterministic weighted index (Access 40%, Gender 30%, Learning Quality 30%) rather than an opaque model.',
  },
  {
    title: '6. Missing & Unavailable Data Policy',
    body: 'Not every country reports every indicator for every year. Missing observations are explicitly displayed as "Unavailable" and shaded in neutral slate on the world map—never coerced to zero or imputed silently.',
  },
  {
    title: '7. Matched SDG 12 Interventions & ND-GAIN Climate Urgency',
    body: 'EduImpact joins education indicators with University of Notre Dame ND-GAIN Vulnerability and Readiness scores (1995–2024) by ISO-3. Primary-to-secondary drop-off is computed transparently as a cross-sectional NER proxy, and reusable kit allocations state all 3-year reuse assumptions explicitly.',
  },
];

export function MethodologyPage() {
  return (
    <div>
      <PageHeader
        title="Analytical Methodology"
        description="Definitions, indicator formulas, measurement boundaries, and epistemic safeguards governing EduImpact analytics."
        dataSourceType="REPORTED"
        badgeText="Methodology Specification"
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {METHODOLOGY_SECTIONS.map((sec) => (
          <section
            key={sec.title}
            className="bento-card animate-fade-up p-6"
          >
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileText className="h-4 w-4 text-[#0f2442]" />
              {sec.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{sec.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
