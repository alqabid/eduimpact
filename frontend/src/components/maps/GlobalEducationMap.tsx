import type { Layer, PathOptions } from 'leaflet';
import { useMemo, useState } from 'react';
import { GeoJSON, MapContainer, TileLayer } from 'react-leaflet';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ArrowRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { MapCountryDatum, MapIndicatorKey } from '../../types';
import { formatCount, formatPercent, formatRatio, formatYears } from '../../utils/formatters';
import {
  getColorForIndicatorValue,
  MAP_INDICATOR_CONFIGS,
  UNAVAILABLE_COLOR,
} from '../../utils/mapThresholds';

interface FloatingStatTile {
  label: string;
  value: string;
  subtext: string;
}

interface GlobalEducationMapProps {
  data: MapCountryDatum[];
  selectedCountryIso3: string;
  onSelectCountry: (iso3: string) => void;
  floatingStats?: {
    left: FloatingStatTile;
    center: FloatingStatTile;
    right: FloatingStatTile;
  };
}

const INDICATOR_OPTIONS: { key: MapIndicatorKey; shortLabel: string }[] = [
  { key: 'out_of_school_total', shortLabel: 'Out-of-School' },
  { key: 'lays', shortLabel: 'Learning (LAYS)' },
  { key: 'gender_parity_primary', shortLabel: 'Gender Parity' },
  { key: 'female_primary_ner', shortLabel: 'Female NER' },
  { key: 'male_primary_ner', shortLabel: 'Male NER' },
  { key: 'formal_education_share', shortLabel: 'Formal Share' },
];

export function GlobalEducationMap({
  data,
  selectedCountryIso3,
  onSelectCountry,
  floatingStats,
}: GlobalEducationMapProps) {
  const [indicator, setIndicator] = useState<MapIndicatorKey>('out_of_school_total');
  const [clickedIso3, setClickedIso3] = useState<string | null>(
    selectedCountryIso3 !== 'ALL' ? selectedCountryIso3 : null
  );
  const navigate = useNavigate();

  const geoJsonData = useMemo(() => {
    const topology = worldAtlas as unknown as Topology<{
      countries: GeometryCollection<{ name: string }>;
    }>;
    return feature(topology, topology.objects.countries);
  }, []);

  const dataByNumericId = useMemo(() => {
    const map = new Map<string, MapCountryDatum>();
    data.forEach((d) => {
      map.set(d.isoNumeric.padStart(3, '0'), d);
    });
    return map;
  }, [data]);

  const activeCountry = useMemo(() => {
    const targetIso = clickedIso3 ?? (selectedCountryIso3 !== 'ALL' ? selectedCountryIso3 : null);
    if (!targetIso) return null;
    return data.find((d) => d.iso3 === targetIso) ?? null;
  }, [clickedIso3, selectedCountryIso3, data]);

  const indicatorConfig = MAP_INDICATOR_CONFIGS[indicator];

  const getStyle = (geoFeature: GeoJSON.Feature | undefined): PathOptions => {
    const numId = String(geoFeature?.id ?? '').padStart(3, '0');
    const datum = dataByNumericId.get(numId);
    const val = datum ? datum[indicator] : null;
    const isSelected = Boolean(datum && activeCountry?.iso3 === datum.iso3);

    return {
      fillColor: getColorForIndicatorValue(indicator, val),
      weight: isSelected ? 2 : 0.7,
      opacity: 1,
      color: isSelected ? '#0F172A' : '#FFFFFF',
      fillOpacity: datum ? 0.88 : 0.4,
    };
  };

  const formatDatumValue = (datum: MapCountryDatum): string => {
    const val = datum[indicator];
    if (val === null || val === undefined) return 'Unavailable';
    if (indicator === 'out_of_school_total') return formatCount(val);
    if (indicator === 'lays') return formatYears(val);
    if (indicator === 'gender_parity_primary') return formatRatio(val);
    return formatPercent(val);
  };

  const onEachCountry = (geoFeature: GeoJSON.Feature, layer: Layer) => {
    const numId = String(geoFeature.id ?? '').padStart(3, '0');
    const datum = dataByNumericId.get(numId);
    const fallbackName = String(
      (geoFeature.properties as { name?: string } | undefined)?.name ?? 'Territory'
    );

    const tooltipHtml = datum
      ? `<div style="min-width:170px">
          <div style="font-weight:700;color:#0F172A">${datum.countryName} (${datum.iso3})</div>
          <div style="color:#475569;font-size:11px;margin-top:2px">${indicatorConfig.label}</div>
          <div style="font-weight:700;color:#0F172A;margin-top:2px">${formatDatumValue(datum)}</div>
        </div>`
      : `<div><strong>${fallbackName}</strong><br/><span style="color:#64748B">Data Unavailable</span></div>`;

    layer.bindTooltip(tooltipHtml, { sticky: true, opacity: 0.98 });

    layer.on({
      click: () => {
        if (datum) {
          setClickedIso3(datum.iso3);
        }
      },
    });
  };

  return (
    <div className="relative">
      {/* Centered Indicator Pill Switcher */}
      <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
        {INDICATOR_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => setIndicator(opt.key)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              indicator === opt.key
                ? 'border-slate-950 bg-slate-950 text-white shadow-xs'
                : 'border-slate-200 bg-white/90 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-950'
            }`}
          >
            {opt.shortLabel}
          </button>
        ))}
      </div>

      {/* Full-Width Open Map Stage (Not trapped in a card) */}
      <div className="relative h-[430px] w-full overflow-hidden rounded-3xl sm:h-[500px]">
        <MapContainer
          center={[20, 10]}
          zoom={2}
          minZoom={1.5}
          maxZoom={6}
          scrollWheelZoom={false}
          className="h-full w-full !bg-[#FAFAFC]"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png"
          />
          <GeoJSON
            key={`${indicator}-${activeCountry?.iso3 ?? 'none'}-${data[0]?.year ?? 2023}`}
            data={geoJsonData as GeoJSON.GeoJsonObject}
            style={getStyle}
            onEachFeature={onEachCountry}
          />
        </MapContainer>

        {/* Soft Top & Bottom Edge Fades Blending Map Seamlessly Into Page Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[400] h-10 bg-gradient-to-b from-[#FAFAFC] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[400] h-24 bg-gradient-to-t from-[#FAFAFC] via-[#FAFAFC]/70 to-transparent"
        />

        {/* Floating Threshold Legend (Bottom-Left) */}
        <div className="pointer-events-auto absolute top-4 left-4 z-[450] hidden flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-slate-200/90 bg-white/92 px-3.5 py-2 text-[11px] shadow-sm backdrop-blur-md md:flex">
          <span className="font-semibold text-slate-800">{indicatorConfig.unitLabel}:</span>
          {indicatorConfig.thresholds.map((bucket) => (
            <div key={bucket.label} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-xs border border-slate-300/60"
                style={{ backgroundColor: bucket.color }}
              />
              <span className="text-slate-600">{bucket.label}</span>
            </div>
          ))}
          <div className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-xs border border-slate-300/60"
              style={{ backgroundColor: UNAVAILABLE_COLOR }}
            />
            <span className="text-slate-500">N/A</span>
          </div>
        </div>

        {/* Floating Country Detail Overlay (Appears when a country is clicked) */}
        {activeCountry && (
          <div className="animate-fade-up absolute top-4 right-4 z-[460] w-72 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div>
                <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  {activeCountry.region}
                </p>
                <h3 className="text-base font-bold text-slate-950">
                  {activeCountry.countryName}
                </h3>
                <p className="font-mono text-[11px] text-slate-500">
                  {activeCountry.iso3} · {activeCountry.year}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setClickedIso3(null);
                  if (selectedCountryIso3 === activeCountry.iso3) {
                    onSelectCountry('ALL');
                  }
                }}
                aria-label="Close country panel"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">Out-of-School</dt>
                <dd className="tabular-nums font-semibold text-slate-950">
                  {formatCount(activeCountry.out_of_school_total)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">LAYS</dt>
                <dd className="tabular-nums font-semibold text-slate-950">
                  {formatYears(activeCountry.lays)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">Primary GPI</dt>
                <dd className="tabular-nums font-semibold text-slate-950">
                  {formatRatio(activeCountry.gender_parity_primary)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">Formal Share</dt>
                <dd className="tabular-nums font-semibold text-slate-950">
                  {formatPercent(activeCountry.formal_education_share)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onSelectCountry(
                    selectedCountryIso3 === activeCountry.iso3 ? 'ALL' : activeCountry.iso3
                  )
                }
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100"
              >
                {selectedCountryIso3 === activeCountry.iso3 ? 'Clear Focus' : 'Focus'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectCountry(activeCountry.iso3);
                  navigate('/intelligence/predictions');
                }}
                className="inline-flex items-center justify-center gap-1 rounded-full bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800"
              >
                Forecast <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3 Floating Stat Tiles Over Lower Map Edge (Matching Reference Expo) */}
      {floatingStats && (
        <div className="relative z-[450] mx-auto -mt-12 grid max-w-4xl grid-cols-1 items-center gap-4 px-2 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.12)] backdrop-blur-md">
            <p className="text-xs font-medium text-slate-500">{floatingStats.left.label}</p>
            <p className="font-mono-num mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
              {floatingStats.left.value}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">{floatingStats.left.subtext}</p>
          </div>

          <div className="rounded-2xl bg-slate-950 p-5 text-center text-white shadow-[0_22px_48px_-12px_rgba(15,23,42,0.35)] sm:-translate-y-2">
            <p className="text-xs font-medium text-slate-300">{floatingStats.center.label}</p>
            <p className="font-mono-num mt-1.5 text-3xl font-bold tracking-tight text-white">
              {floatingStats.center.value}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">{floatingStats.center.subtext}</p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.12)] backdrop-blur-md">
            <p className="text-xs font-medium text-slate-500">{floatingStats.right.label}</p>
            <p className="font-mono-num mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
              {floatingStats.right.value}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">{floatingStats.right.subtext}</p>
          </div>
        </div>
      )}
    </div>
  );
}
