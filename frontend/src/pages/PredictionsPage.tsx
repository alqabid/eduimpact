import { AlertCircle, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChartContainer,
  DataTable,
  ErrorState,
  LoadingState,
  MetricStrip,
  PageHeader,
  type ColumnDef,
} from '../components/common';
import { useFilters } from '../context/FilterContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { eduImpactApi } from '../services/eduImpactApi';
import type { PredictionModelType, VulnerabilityAssessment } from '../types';
import { formatCount, formatYears } from '../utils/formatters';

export function PredictionsPage() {
  const { selectedCountry, countries, mockMode } = useFilters();
  const [countryIso, setCountryIso] = useState<string>(
    selectedCountry !== 'ALL' ? selectedCountry : 'NGA'
  );
  const [modelType, setModelType] = useState<PredictionModelType>('out_of_school_forecast');
  const [horizonYears, setHorizonYears] = useState<number>(3);

  useEffect(() => {
    if (selectedCountry !== 'ALL') {
      setCountryIso(selectedCountry);
    }
  }, [selectedCountry]);

  const { data, meta, loading, error, refetch } = useApiQuery(
    () =>
      eduImpactApi.postPrediction({
        iso3: countryIso,
        modelType,
        horizonYears,
      }),
    [countryIso, modelType, horizonYears, mockMode]
  );

  if (loading) return <LoadingState message="Requesting model inference from backend..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const { prediction, vulnerabilityRankings } = data;

  const formatMetricVal = (v: number | null | undefined) => {
    if (v === null || v === undefined) return 'N/A';
    return prediction.unit === 'count' ? formatCount(v, true) : formatYears(v);
  };

  const vulnColumns: ColumnDef<VulnerabilityAssessment>[] = [
    {
      key: 'countryName',
      header: 'Country',
      sortValue: (r) => r.countryName,
      render: (r) => (
        <div>
          <span className="font-medium text-slate-900">{r.countryName}</span>
          <span className="ml-1.5 text-xs text-slate-400">{r.iso3}</span>
        </div>
      ),
    },
    {
      key: 'compositeScore',
      header: 'Vulnerability Score',
      align: 'right',
      sortValue: (r) => r.compositeScore,
      render: (r) =>
        r.compositeScore !== null ? (
          <span className="font-semibold text-slate-900">{r.compositeScore.toFixed(1)} / 100</span>
        ) : (
          <span className="text-xs text-slate-400">Insufficient Data</span>
        ),
    },
    {
      key: 'riskTier',
      header: 'Risk Tier',
      sortValue: (r) => r.riskTier,
      render: (r) => {
        const cls =
          r.riskTier === 'Critical'
            ? 'bg-rose-100 text-rose-800'
            : r.riskTier === 'High'
              ? 'bg-amber-100 text-amber-800'
              : r.riskTier === 'Moderate'
                ? 'bg-sky-100 text-sky-800'
                : r.riskTier === 'Low'
                  ? 'border border-slate-200 bg-slate-100 text-slate-800'
                  : 'bg-slate-100 text-slate-600';
        return (
          <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${cls}`}>
            {r.riskTier}
          </span>
        );
      },
    },
    {
      key: 'accessRisk',
      header: 'Access Risk',
      align: 'right',
      sortValue: (r) => r.accessRiskComponent,
      render: (r) => (r.accessRiskComponent !== null ? r.accessRiskComponent.toFixed(1) : '—'),
    },
    {
      key: 'genderRisk',
      header: 'Gender Risk',
      align: 'right',
      sortValue: (r) => r.genderRiskComponent,
      render: (r) => (r.genderRiskComponent !== null ? r.genderRiskComponent.toFixed(1) : '—'),
    },
    {
      key: 'learningRisk',
      header: 'Learning Risk',
      align: 'right',
      sortValue: (r) => r.learningRiskComponent,
      render: (r) => (r.learningRiskComponent !== null ? r.learningRiskComponent.toFixed(1) : '—'),
    },
    {
      key: 'completeness',
      header: 'Data Coverage',
      align: 'right',
      sortValue: (r) => r.dataCompletenessPercent,
      render: (r) => `${r.dataCompletenessPercent}%`,
    },
  ];

  return (
    <div>
      <PageHeader
        title="AI Predictions & Vulnerability Analysis"
        description="Inspect backend-served forecasts from externally trained Colab models alongside deterministic statistical vulnerability scoring."
        dataSourceType={
          modelType === 'education_vulnerability'
            ? 'STATISTICAL_SCORING'
            : 'MODEL_FORECAST'
        }
        badgeText={
          prediction.status === 'EXPERIMENTAL'
            ? 'Experimental Model Estimate'
            : prediction.status === 'UNAVAILABLE'
              ? 'Model Unavailable'
              : modelType === 'education_vulnerability'
                ? 'Statistical Scoring'
                : 'Colab ML Forecast (Estimate)'
        }
      />

      <div className="bento-card animate-fade-up mb-6 grid grid-cols-1 overflow-hidden md:grid-cols-12">
        <div className="relative h-44 md:col-span-5 md:h-auto">
          <img
            src="/images/banner-forecasting.jpg"
            alt="Education researchers reviewing statistical forecasts"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-white/30 to-transparent md:bg-gradient-to-l md:from-white md:via-white/35 md:to-transparent"
          />
        </div>
        <div className="flex flex-col justify-center p-5 md:col-span-7 md:p-6">
          <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            Transparent Forecasting
          </p>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-950">
            Separate Historical Facts from Statistical Estimates
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            {meta?.disclaimer ??
              'Model predictions are future statistical estimates with uncertainty intervals, never official reported statistics.'}
          </p>
        </div>
      </div>

      {/* Model & Country Controls */}
      <div className="bento-card mb-6 grid grid-cols-1 gap-4 p-4 sm:grid-cols-3">
        <div>
          <label htmlFor="pred-model" className="block text-xs font-semibold text-neutral-700">
            Analytical Model
          </label>
          <select
            id="pred-model"
            value={modelType}
            onChange={(e) => setModelType(e.target.value as PredictionModelType)}
            className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
          >
            <option value="out_of_school_forecast">
              1. Out-of-School Population Forecasting
            </option>
            <option value="learning_outcome_experimental">
              2. Learning Outcome Prediction (Experimental)
            </option>
            <option value="education_vulnerability">
              3. Education Vulnerability Analysis (Statistical)
            </option>
          </select>
        </div>

        <div>
          <label htmlFor="pred-country" className="block text-xs font-semibold text-neutral-700">
            Target Country
          </label>
          <select
            id="pred-country"
            value={countryIso}
            onChange={(e) => setCountryIso(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none"
          >
            {[...countries]
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((c) => (
                <option key={c.iso3} value={c.iso3}>
                  {c.name} ({c.iso3})
                </option>
              ))}
          </select>
        </div>

        <div>
          <label htmlFor="pred-horizon" className="block text-xs font-semibold text-neutral-700">
            Forecast Horizon
          </label>
          <select
            id="pred-horizon"
            value={horizonYears}
            onChange={(e) => setHorizonYears(Number(e.target.value))}
            disabled={modelType === 'education_vulnerability'}
            className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-900 focus:outline-none disabled:opacity-40"
          >
            <option value={2}>2 Years (2024–2025)</option>
            <option value={3}>3 Years (2024–2026)</option>
            <option value={5}>5 Years (2024–2028)</option>
          </select>
        </div>
      </div>

      {/* Model Output Area */}
      {modelType !== 'education_vulnerability' && (
        <div className="mb-6 space-y-6">
          {prediction.status === 'UNAVAILABLE' ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-amber-600" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">
                {prediction.modelName} — Unavailable for {prediction.countryName}
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
                {prediction.unavailableReason}
              </p>
              {prediction.metrics.note && (
                <p className="mt-2 text-xs font-medium text-slate-500">
                  {prediction.metrics.note}
                </p>
              )}
            </div>
          ) : (
            <>
              <MetricStrip
                items={[
                  {
                    label: 'Model MAE',
                    value: formatMetricVal(prediction.metrics.mae),
                    subtext: 'Mean Absolute Error (validation)',
                  },
                  {
                    label: 'Model RMSE',
                    value: formatMetricVal(prediction.metrics.rmse),
                    subtext: 'Root Mean Squared Error',
                  },
                  {
                    label: 'Validation R²',
                    value:
                      prediction.metrics.r2 !== null && prediction.metrics.r2 !== undefined
                        ? prediction.metrics.r2.toFixed(2)
                        : 'N/A',
                    subtext: 'Explained variance on holdout set',
                  },
                  {
                    label: 'MAPE',
                    value:
                      prediction.metrics.mapePercent !== null &&
                      prediction.metrics.mapePercent !== undefined
                        ? `${prediction.metrics.mapePercent.toFixed(1)}%`
                        : 'N/A',
                    subtext: `Trained: ${prediction.trainedAt ?? 'Backend Managed'}`,
                  },
                ]}
              />

              <ChartContainer
                title={`${prediction.countryName}: Historical Reported vs. Forecast (${prediction.targetIndicator})`}
                subtitle="Solid line = historical reported statistics · Dashed line = model forecast with uncertainty band"
                footerNote={prediction.methodologySummary}
              >
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={prediction.series}
                      margin={{ top: 15, right: 20, left: 10, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#334155' }} />
                      <YAxis
                        tickFormatter={(v) =>
                          prediction.unit === 'count' ? formatCount(v, true) : `${v}y`
                        }
                        tick={{ fontSize: 11, fill: '#64748b' }}
                      />
                      <Tooltip
                        formatter={(value, name) => [
                          prediction.unit === 'count'
                            ? formatCount(Number(value))
                            : formatYears(Number(value)),
                          String(name),
                        ]}
                        contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0', fontSize: 12 }}
                      />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <ReferenceLine
                        x={
                          prediction.series.filter((pt) => !pt.isForecast).slice(-1)[0]?.year ?? 2020
                        }
                        stroke="#64748b"
                        strokeDasharray="3 3"
                        label={{
                          value: 'Forecast Start',
                          position: 'top',
                          fontSize: 11,
                          fill: '#94a3b8',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="upperBound"
                        name="Upper Uncertainty Bound"
                        stroke="none"
                        fill="#0d9488"
                        fillOpacity={0.12}
                      />
                      <Line
                        type="monotone"
                        dataKey="actualValue"
                        name="Historical Reported"
                        stroke="#0f2442"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#0f2442' }}
                        connectNulls={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="predictedValue"
                        name="Model Fit / Forecast"
                        stroke="#0d9488"
                        strokeWidth={2.5}
                        strokeDasharray="5 5"
                        dot={{ r: 3.5, fill: '#0d9488' }}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </ChartContainer>
            </>
          )}

          {/* Model Limitations Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-slate-900">
              Model Scope & Known Limitations
            </h3>
            <p className="mt-1 text-xs text-slate-600">{prediction.methodologySummary}</p>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
              {prediction.limitations.map((lim) => (
                <li key={lim} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  <span>{lim}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Statistical Vulnerability Scoring Section */}
      <ChartContainer
        title="Education Vulnerability Analysis (Statistical Scoring)"
        subtitle="Deterministic composite index (0–100) combining Access, Gender Parity, and Learning Quality deficits"
        rightSlot={
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            <ShieldAlert className="h-3.5 w-3.5 text-[#0f2442]" />
            Non-ML Statistical Index
          </span>
        }
      >
        <DataTable
          columns={vulnColumns}
          data={vulnerabilityRankings}
          rowKey={(r) => r.iso3}
          initialSortKey="compositeScore"
        />
      </ChartContainer>
    </div>
  );
}
