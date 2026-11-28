import type { Layer, PathOptions } from 'leaflet';
import { useMemo, useState } from 'react';
import { GeoJSON, MapContainer, TileLayer } from 'react-leaflet';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ArrowRight, Globe2, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { MapCountryDatum, MapIndicatorKey } from '../../types';
import { formatCount, formatPercent, formatRatio, formatYears } from '../../utils/formatters';
import {
  getColorForIndicatorValue,
  MAP_INDICATOR_CONFIGS,
  UNAVAILABLE_COLOR,
} from '../../utils/mapThresholds';

interface GlobalEducationMapProps {
  data: MapCountryDatum[];
  selectedCountryIso3: string;
  onSelectCountry: (iso3: string) => void;
}

const INDICATOR_OPTIONS: MapIndicatorKey[] = [
  'out_of_school_total',
  'lays',
  'female_primary_ner',
  'male_primary_ner',
  'gender_parity_primary',
  'formal_education_share',
];

export function GlobalEducationMap({
  data,
  selectedCountryIso3,
  onSelectCountry,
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

  const getStyle = (geoFeature?: GeoJSON.Feature): PathOptions => {
    const rawId = geoFeature?.id !== undefined ? String(geoFeature.id).padStart(3, '0') : '';
    const record = dataByNumericId.get(rawId);
    const val = record ? record[indicator] : null;
    const isSelected = record && activeCountry && record.iso3 === activeCountry.iso3;

    return {
      fillColor: getColorForIndicatorValue(indicator, val),
      weight: isSelected ? 2 : 0.75,
      opacity: 1,
      color: isSelected ? '#0f2442' : '#94a3b8',
      fillOpacity: val !== null && val !== undefined ? 0.85 : 0.55,
    };
  };

  const onEachCountry = (geoFeature: GeoJSON.Feature, layer: Layer) => {
    const rawId = geoFeature.id !== undefined ? String(geoFeature.id).padStart(3, '0') : '';
    const record = dataByNumericId.get(rawId);
    const props = geoFeature.properties as { name?: string } | null;
    const fallbackName = props?.name ?? 'Unknown Territory';

    if (!record) {
      layer.bindTooltip(
        `<div class="font-medium">${fallbackName}</div><div class="text-slate-300">Data unavailable for this indicator</div>`,
        { sticky: true }
      );
      return;
    }

    const val = record[indicator];
    const formatted =
      val !== null && val !== undefined
        ? indicatorConfig.formatValue(val)
        : 'Data unavailable';

    layer.bindTooltip(
      `<div class="font-semibold">${record.countryName} (${record.year})</div>` +
        `<div class="text-xs text-slate-200">${indicatorConfig.shortLabel}: <span class="font-semibold text-white">${formatted}</span></div>`,
      { sticky: true }
    );

    layer.on({
      click: () => {
        setClickedIso3(record.iso3);
      },
    });
  };

  return (
    <div className="bento-card p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-teal-300" />
            <h2 className="text-base font-bold tracking-tight text-white">
              Global Education Indicator Map
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-neutral-300">
            {indicatorConfig.description} Click any highlighted country to inspect its profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="map-indicator-select" className="text-xs font-semibold text-neutral-300">
            Indicator:
          </label>
          <select
            id="map-indicator-select"
            value={indicator}
            onChange={(e) => setIndicator(e.target.value as MapIndicatorKey)}
            className="rounded-full border border-white/20 bg-black/40 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors focus:border-teal-400 focus:outline-none"
          >
            {INDICATOR_OPTIONS.map((key) => (
              <option key={key} value={key} className="bg-neutral-900 text-white">
                {MAP_INDICATOR_CONFIGS[key].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="h-[380px] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            <MapContainer
              center={[18, 12]}
              zoom={2}
              minZoom={1.5}
              maxZoom={6}
              scrollWheelZoom={false}
              className="h-full w-full"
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
          </div>

          {/* Documented Threshold Legend */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-xs">
            <span className="font-semibold text-neutral-200">
              Thresholds ({indicatorConfig.unitLabel}):
            </span>
            {indicatorConfig.thresholds.map((bucket) => (
              <div key={bucket.label} className="flex items-center gap-1.5">
                <span
                  className="inline-block h-3 w-3 rounded-xs border border-white/30"
                  style={{ backgroundColor: bucket.color }}
                />
                <span className="text-neutral-300">{bucket.label}</span>
              </div>
            ))}
            <div className="flex items-center gap-1.5">
              <span
                className="inline-block h-3 w-3 rounded-xs border border-white/30"
                style={{ backgroundColor: UNAVAILABLE_COLOR }}
              />
              <span className="text-neutral-400">Data Unavailable</span>
            </div>
          </div>
        </div>

        {/* Country Summary Panel */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-black/35 p-4 lg:col-span-4">
          {activeCountry ? (
            <div>
              <div className="flex items-start justify-between gap-2 border-b border-white/15 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                    {activeCountry.region}
                  </span>
                  <h3 className="text-lg font-bold text-white">
                    {activeCountry.countryName}
                  </h3>
                  <p className="font-mono text-[11px] text-neutral-400">
                    ISO3: {activeCountry.iso3} · {activeCountry.year}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onSelectCountry(
                      selectedCountryIso3 === activeCountry.iso3 ? 'ALL' : activeCountry.iso3
                    )
                  }
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-md transition-colors ${
                    selectedCountryIso3 === activeCountry.iso3
                      ? 'bg-white/20 text-white hover:bg-white/30'
                      : 'bg-white text-neutral-950 hover:bg-neutral-200'
                  }`}
                >
                  {selectedCountryIso3 === activeCountry.iso3 ? 'Clear Focus' : 'Focus Country'}
                </button>
              </div>

              <dl className="mt-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-neutral-300">Out-of-School Population (Count)</dt>
                  <dd className="tabular-nums font-semibold text-white">
                    {formatCount(activeCountry.out_of_school_total)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-neutral-300">Learning-Adjusted Years (LAYS)</dt>
                  <dd className="tabular-nums font-semibold text-white">
                    {formatYears(activeCountry.lays)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-neutral-300">Female Primary NER</dt>
                  <dd className="tabular-nums font-semibold text-white">
                    {formatPercent(activeCountry.female_primary_ner)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-neutral-300">Male Primary NER</dt>
                  <dd className="tabular-nums font-semibold text-white">
                    {formatPercent(activeCountry.male_primary_ner)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-neutral-300">Gender Parity Index (Primary)</dt>
                  <dd className="tabular-nums font-semibold text-white">
                    {formatRatio(activeCountry.gender_parity_primary)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-neutral-300">Formal Education Share</dt>
                  <dd className="tabular-nums font-semibold text-white">
                    {formatPercent(activeCountry.formal_education_share)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 grid grid-cols-2 gap-2 border-t border-white/15 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    onSelectCountry(activeCountry.iso3);
                    navigate('/education/access');
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  Access <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCountry(activeCountry.iso3);
                    navigate('/intelligence/predictions');
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-full bg-white px-2.5 py-1.5 text-xs font-bold text-neutral-950 hover:bg-neutral-200"
                >
                  Forecast <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-teal-300">
                <MapPin className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-white">
                Select a Country on the Map
              </p>
              <p className="mt-1 max-w-xs text-xs text-neutral-300">
                Click any shaded territory to inspect its reported out-of-school counts, LAYS, gender parity, and formal education share.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
