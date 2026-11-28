import { useEffect, useState } from 'react';
import { Leaf, RefreshCw } from 'lucide-react';
import {
  DataTable,
  ErrorState,
  InfoBanner,
  LoadingState,
  MetricStrip,
  PageHeader,
} from '../components/common';
import type { ColumnDef } from '../components/common';
import { eduImpactApi } from '../services/eduImpactApi';
import type { InterventionAllocationRow, InterventionPlanResponse } from '../types';
import { formatCount } from '../utils/formatters';

export function SDG12PlannerPage() {
  const [reusableKits, setReusableKits] = useState(50000);
  const [curriculaGrants, setCurriculaGrants] = useState(25);
  const [focusRegion, setFocusRegion] = useState('ALL');
  const [targetArchetype, setTargetArchetype] = useState('ALL');
  const [prioritizeClimate, setPrioritizeClimate] = useState(true);

  const [plan, setPlan] = useState<InterventionPlanResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const runPlan = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await eduImpactApi.buildInterventionPlan({
        reusableKits,
        sustainabilityCurriculaGrants: curriculaGrants,
        focusRegion,
        targetArchetype,
        prioritizeClimate,
      });
      setPlan(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to compute SDG 12 allocation plan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runPlan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columns: ColumnDef<InterventionAllocationRow>[] = [
    {
      key: 'countryName',
      header: 'Country',
      sortValue: (r) => r.countryName,
      render: (r) => (
        <div>
          <span className="font-semibold text-neutral-950">{r.countryName}</span>
          <span className="ml-1.5 text-xs text-neutral-500">{r.iso3}</span>
        </div>
      ),
    },
    {
      key: 'failureLabel',
      header: 'Bottleneck',
      sortValue: (r) => r.failureLabel,
      render: (r) => <span className="text-xs text-neutral-700">{r.failureLabel}</span>,
    },
    {
      key: 'efficiencyScore',
      header: 'Efficiency Score',
      align: 'right',
      sortValue: (r) => r.efficiencyScore,
      render: (r) => r.efficiencyScore.toFixed(1),
    },
    {
      key: 'climateUrgencyScore',
      header: 'ND-GAIN Urgency',
      align: 'right',
      sortValue: (r) => r.climateUrgencyScore ?? -1,
      render: (r) =>
        r.climateUrgencyScore !== null ? r.climateUrgencyScore.toFixed(1) : '—',
    },
    {
      key: 'allocatedKits',
      header: 'Reusable Kits',
      align: 'right',
      sortValue: (r) => r.allocatedKits,
      render: (r) => (
        <span className="font-semibold text-emerald-700">
          {r.allocatedKits.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'curriculumGrantAssigned',
      header: 'SDG 12 Curriculum',
      align: 'center',
      sortValue: (r) => (r.curriculumGrantAssigned ? 1 : 0),
      render: (r) =>
        r.curriculumGrantAssigned ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
            <Leaf className="h-3 w-3" /> Assigned
          </span>
        ) : (
          <span className="text-xs text-neutral-400">—</span>
        ),
    },
    {
      key: 'estimatedSingleUseSetsAvoided',
      header: 'Single-Use Sets Avoided',
      align: 'right',
      sortValue: (r) => r.estimatedSingleUseSetsAvoided,
      render: (r) => formatCount(r.estimatedSingleUseSetsAvoided, true),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="SDG 12 Resource & Curriculum Planner"
        description="Allocate a fixed pool of durable reusable learning kits and SDG 12 sustainability curriculum grants across countries using their Education Efficiency Score and ND-GAIN climate urgency."
        dataSourceType="STATISTICAL_SCORING"
        badgeText="Scenario Planner (Stated Assumptions)"
      />

      <div className="bento-card animate-fade-up p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Reusable Learning Kits
            </label>
            <input
              type="number"
              min={100}
              max={5000000}
              step={5000}
              value={reusableKits}
              onChange={(e) => setReusableKits(Math.max(100, Number(e.target.value) || 100))}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Sustainability Curricula Grants
            </label>
            <input
              type="number"
              min={1}
              max={200}
              value={curriculaGrants}
              onChange={(e) => setCurriculaGrants(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Focus Region
            </label>
            <select
              value={focusRegion}
              onChange={(e) => setFocusRegion(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
            >
              <option value="ALL">All Regions</option>
              <option value="Sub-Saharan Africa">Sub-Saharan Africa</option>
              <option value="South Asia">South Asia</option>
              <option value="Middle East & North Africa">Middle East &amp; North Africa</option>
              <option value="Latin America & Caribbean">Latin America &amp; Caribbean</option>
              <option value="East Asia & Pacific">East Asia &amp; Pacific</option>
              <option value="Europe & Central Asia">Europe &amp; Central Asia</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Target Bottleneck
            </label>
            <select
              value={targetArchetype}
              onChange={(e) => setTargetArchetype(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
            >
              <option value="ALL">All Bottlenecks</option>
              <option value="QUALITY_TRAP">Quality Trap</option>
              <option value="RETENTION_LEAK">Retention Leak</option>
              <option value="ACCESS_GAP">Access Gap</option>
              <option value="GENDER_BARRIER">Gender Barrier</option>
              <option value="READY_TO_SCALE">Ready to Scale</option>
            </select>
          </div>

          <div className="flex flex-col justify-between gap-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
              <input
                type="checkbox"
                checked={prioritizeClimate}
                onChange={(e) => setPrioritizeClimate(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              Prioritize ND-GAIN climate risk
            </label>
            <button
              type="button"
              onClick={() => void runPlan()}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Run Allocation Plan
            </button>
          </div>
        </div>
      </div>

      {loading && <LoadingState message="Optimizing SDG 12 kit & curriculum allocation..." />}
      {error && <ErrorState message={error} onRetry={runPlan} />}

      {plan && !loading && (
        <>
          <MetricStrip
            items={[
              {
                label: 'Students Reached (3-yr reuse)',
                value: formatCount(plan.estimatedStudentsReached, true),
                subtext: `Across ${plan.countriesTargeted} targeted countries`,
                badge: '3× Reuse',
              },
              {
                label: 'Single-Use Sets Avoided',
                value: formatCount(plan.estimatedSingleUseSetsAvoided, true),
                subtext: `${plan.totalKitsAllocated.toLocaleString()} durable kits allocated`,
                badge: 'SDG 12.5',
              },
              {
                label: 'Paper & Binding Saved',
                value: `${formatCount(plan.estimatedPaperSavedKg, true)} kg`,
                subtext: 'Based on 1.4 kg per avoided textbook set',
                badge: 'Est. kg',
              },
              {
                label: 'Climate-Urgent Share',
                value: `${plan.climatePrioritySharePercent.toFixed(1)}%`,
                subtext: `${plan.totalCurriculaGrantsAssigned} SDG 12 curriculum grants`,
              },
            ]}
          />

          <DataTable
            columns={columns}
            data={plan.allocations}
            rowKey={(r) => r.iso3}
            initialSortKey="allocatedKits"
            initialSortDir="desc"
          />

          <InfoBanner tone="warning" title="Stated Scenario Assumptions (Not Observed Field Counts)">
            {plan.assumptions.join(' ')}
          </InfoBanner>
        </>
      )}
    </div>
  );
}
