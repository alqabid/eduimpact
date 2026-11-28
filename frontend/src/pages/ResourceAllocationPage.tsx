import { ArrowLeftRight, Play } from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChartContainer,
  DataTable,
  ErrorState,
  InfoBanner,
  LoadingState,
  MetricStrip,
  PageHeader,
  type ColumnDef,
} from '../components/common';
import { useFilters } from '../context/FilterContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { eduImpactApi } from '../services/eduImpactApi';
import { SIMULATED_RESOURCE_INVENTORIES } from '../services/mockData';
import type { AllocationSimulationResult, ResourceInventory } from '../types';
import { formatCount, formatCurrencyUsd, formatKg, formatPercent } from '../utils/formatters';

export function ResourceAllocationPage() {
  const { selectedCountry, mockMode } = useFilters();
  const [materialType, setMaterialType] = useState<string>('ALL');
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(500);
  const [prioritizeLowIncome, setPrioritizeLowIncome] = useState<boolean>(true);
  const [simResult, setSimResult] = useState<AllocationSimulationResult | null>(null);
  const [simLoading, setSimLoading] = useState<boolean>(false);
  const [simError, setSimError] = useState<string | null>(null);

  const { data, loading, error, refetch } = useApiQuery(
    () => eduImpactApi.getResources({ country: selectedCountry }),
    [selectedCountry, mockMode]
  );

  const handleRunSimulation = async () => {
    setSimLoading(true);
    setSimError(null);
    try {
      const res = await eduImpactApi.simulateResourceAllocation({
        materialType,
        maxDistanceKm,
        prioritizeLowIncome,
        ...(data && data.inventories.length === 0
          ? { scenarioInventories: SIMULATED_RESOURCE_INVENTORIES }
          : {}),
      });
      setSimResult(res.data);
    } catch (err) {
      setSimError(err instanceof Error ? err.message : 'Simulation failed.');
    } finally {
      setSimLoading(false);
    }
  };

  if (loading) return <LoadingState message="Loading resource allocation inventories..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const inventoryColumns: ColumnDef<ResourceInventory>[] = [
    {
      key: 'schoolName',
      header: 'School / Institution',
      sortValue: (r) => r.schoolName,
      render: (r) => (
        <div>
          <span className="font-medium text-slate-900">{r.schoolName}</span>
          <span className="block text-xs text-slate-500">
            {r.district}, {r.countryName}
          </span>
        </div>
      ),
    },
    {
      key: 'materialType',
      header: 'Material Type',
      sortValue: (r) => r.materialType,
      render: (r) => (
        <div>
          <span className="text-slate-800">{r.materialType}</span>
          <span className="block text-xs text-slate-400">{r.gradeLevel}</span>
        </div>
      ),
    },
    {
      key: 'available',
      header: 'Available Reusable',
      align: 'right',
      sortValue: (r) => r.availableReusableUnits,
      render: (r) => formatCount(r.availableReusableUnits),
    },
    {
      key: 'required',
      header: 'Required Units',
      align: 'right',
      sortValue: (r) => r.requiredUnits,
      render: (r) => formatCount(r.requiredUnits),
    },
    {
      key: 'netBalance',
      header: 'Surplus / Shortage',
      align: 'right',
      sortValue: (r) => r.netBalance,
      render: (r) => (
        <span
          className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${
            r.netBalance > 0
              ? 'bg-emerald-50 text-emerald-700'
              : r.netBalance < 0
                ? 'bg-rose-50 text-rose-700'
                : 'bg-slate-100 text-slate-600'
          }`}
        >
          {r.netBalance > 0 ? `+${r.netBalance} Surplus` : `${r.netBalance} Shortage`}
        </span>
      ),
    },
    {
      key: 'conditionRating',
      header: 'Condition',
      sortValue: (r) => r.conditionRating,
      render: (r) => <span className="text-xs text-slate-600">{r.conditionRating}</span>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Sustainable Resource Allocation (SDG 12)"
        description="Identify textbook surpluses and shortages across schools and simulate circular redistribution to reduce unnecessary procurement and waste."
        dataSourceType="SIMULATED_DEMO"
      />

      <InfoBanner tone="teal" title="Simulated Demonstration Data">
        The initial four global education datasets do not include school-level textbook inventories or procurement expenditure. The inventories and redistribution simulations below use <strong>clearly labelled simulated demonstration data</strong> to validate SDG 12 workflows.
      </InfoBanner>

      {/* Atmospheric SDG 12 Editorial Visual Banner */}
      <div className="relative mb-6 overflow-hidden rounded-[28px] bg-[#121412] p-6 text-white shadow-[0_20px_40px_-16px_rgba(0,0,0,0.22)]">
        <img
          src="/images/edu-sdg12.jpg"
          alt="Reusable school textbooks"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#111312]/95 via-[#111312]/75 to-transparent" />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-300 backdrop-blur-md">
              SDG 12 · Circular Material Flow
            </span>
            <h2 className="mt-3 text-xl font-bold tracking-tight text-white sm:text-2xl">
              Redistribute reusable textbooks before purchasing new stock
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
              Audit school-level surpluses and deficits, match nearby districts, and quantify avoided paper waste and procurement expenditure.
            </p>
          </div>
          <div className="shrink-0 rounded-2xl border border-white/15 bg-black/50 px-5 py-3.5 backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">
              Simulated Match Potential
            </p>
            <p className="font-mono-num mt-1 text-2xl font-bold text-white">
              {formatPercent(data.summary.potentialMatchRatePercent)}
            </p>
          </div>
        </div>
      </div>

      <MetricStrip
        items={[
          {
            label: 'Schools Audited (Demo)',
            value: String(data.summary.totalSchoolsAudited),
            subtext: 'Participating in circular inventory',
          },
          {
            label: 'Total Reusable Surplus',
            value: formatCount(data.summary.totalSurplusUnits),
            badge: 'Units',
            subtext: 'Available for redistribution',
          },
          {
            label: 'Total Unmet Shortage',
            value: formatCount(data.summary.totalShortageUnits),
            badge: 'Units',
            subtext: 'Reported material deficit',
          },
          {
            label: 'Redistribution Match Rate',
            value: formatPercent(data.summary.potentialMatchRatePercent),
            subtext: 'Shortage addressable via reuse',
          },
        ]}
      />

      {/* Interactive Allocation Simulator */}
      <div className="bento-card mb-6 p-5 sm:p-6">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <ArrowLeftRight className="h-4 w-4 text-teal-300" />
              Resource Redistribution Simulator
            </h2>
            <p className="text-xs text-neutral-300">
              Configure logistics constraints and run a simulated transfer plan via{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-teal-200">
                POST /api/v1/resources/allocation
              </code>
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunSimulation}
            disabled={simLoading}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-neutral-950 transition-colors hover:bg-neutral-200 disabled:opacity-60"
          >
            <Play className="h-3.5 w-3.5" />
            {simLoading ? 'Running Simulation...' : 'Run Allocation Simulation'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/15 bg-black/30 p-4 sm:grid-cols-3">
          <div>
            <label htmlFor="sim-material" className="block text-xs font-semibold text-neutral-300">
              Material Category
            </label>
            <select
              id="sim-material"
              value={materialType}
              onChange={(e) => setMaterialType(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-sm text-white"
            >
              <option value="ALL" className="bg-neutral-900">All Reusable Materials</option>
              <option value="Primary Textbooks" className="bg-neutral-900">Primary Textbooks</option>
              <option value="Secondary STEM Kits" className="bg-neutral-900">Secondary STEM Kits</option>
              <option value="Sustainability Workbooks" className="bg-neutral-900">Sustainability Workbooks</option>
            </select>
          </div>

          <div>
            <label htmlFor="sim-distance" className="block text-xs font-semibold text-neutral-300">
              Max Transfer Distance: <span className="text-teal-300">{maxDistanceKm} km</span>
            </label>
            <input
              id="sim-distance"
              type="range"
              min={150}
              max={600}
              step={25}
              value={maxDistanceKm}
              onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
              className="mt-3 w-full accent-teal-400"
            />
          </div>

          <div className="flex items-center pt-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-200">
              <input
                type="checkbox"
                checked={prioritizeLowIncome}
                onChange={(e) => setPrioritizeLowIncome(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 accent-teal-400"
              />
              Prioritize underserved / rural districts
            </label>
          </div>
        </div>

        {simError && (
          <p className="mt-3 text-xs font-medium text-rose-700">{simError}</p>
        )}

        {simResult && (
          <div className="mt-4 space-y-4 rounded-lg border border-teal-200 bg-teal-50/50 p-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <p className="text-[11px] font-medium text-slate-500">Units Redistributed</p>
                <p className="tabular-nums text-lg font-bold text-slate-900">
                  {formatCount(simResult.totalUnitsRedistributed)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500">Shortage Reduction</p>
                <p className="tabular-nums text-lg font-bold text-teal-700">
                  {formatPercent(simResult.shortageReductionPercent)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500">Est. Procurement Savings</p>
                <p className="tabular-nums text-lg font-bold text-emerald-700">
                  {formatCurrencyUsd(simResult.estimatedCostSavingsUsd)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500">Paper Waste Avoided</p>
                <p className="tabular-nums text-lg font-bold text-slate-900">
                  {formatKg(simResult.estimatedPaperWasteSavedKg)}
                </p>
              </div>
            </div>

            {simResult.transfers.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Recommended Redistribution Routes (Simulated):
                </p>
                {simResult.transfers.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-col justify-between gap-2 rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:flex-row sm:items-center"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">{t.sourceSchoolName}</span>
                      <span className="mx-2 text-teal-700">→</span>
                      <span className="font-semibold text-slate-900">{t.targetSchoolName}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-slate-600">
                      <span className="rounded bg-teal-50 px-2 py-0.5 font-semibold text-teal-800">
                        {t.recommendedTransferUnits} units
                      </span>
                      <span>{t.distanceKm} km</span>
                      <span className="font-medium text-emerald-700">
                        {formatCurrencyUsd(t.estimatedCostSavingsUsd)} saved
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-600">
                No transfer routes fall within {maxDistanceKm} km for the selected material category.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Surplus vs Shortage Chart & Table */}
      <div className="mb-6">
        <ChartContainer
          title="School Resource Balance (Surplus vs. Shortage)"
          subtitle="Positive bars indicate reusable surplus; negative bars indicate unmet demand"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.inventories}
                margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="schoolName"
                  tick={{ fontSize: 10, fill: '#334155' }}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={50}
                />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value) => [`${Number(value)} units`, 'Net Balance']}
                  contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0', fontSize: 12 }}
                />
                <Bar dataKey="netBalance" radius={[4, 4, 0, 0]}>
                  {data.inventories.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={entry.netBalance >= 0 ? '#0d9488' : '#dc2626'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>
      </div>

      <ChartContainer title="School Resource Inventory Ledger (Simulated)">
        <DataTable
          columns={inventoryColumns}
          data={data.inventories}
          rowKey={(r) => r.id}
          initialSortKey="netBalance"
        />
      </ChartContainer>
    </div>
  );
}
