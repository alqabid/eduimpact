import type { MapIndicatorKey } from '../types';
import { formatCount, formatPercent, formatRatio, formatYears } from './formatters';

export interface ThresholdBucket {
  label: string;
  color: string;
  min?: number;
  max?: number;
}

export interface MapIndicatorConfig {
  key: MapIndicatorKey;
  label: string;
  shortLabel: string;
  unitLabel: string;
  description: string;
  thresholds: ThresholdBucket[];
  formatValue: (val: number | null) => string;
}

export const UNAVAILABLE_COLOR = '#e2e8f0';

export const MAP_INDICATOR_CONFIGS: Record<MapIndicatorKey, MapIndicatorConfig> = {
  out_of_school_total: {
    key: 'out_of_school_total',
    label: 'Out-of-School Population (Count)',
    shortLabel: 'Out-of-School Count',
    unitLabel: 'Children / Adolescents (Count)',
    description: 'Reported count of children and adolescents outside formal schooling (absolute headcount, not a percentage).',
    formatValue: (val) => formatCount(val, true),
    thresholds: [
      { label: '< 100K', color: '#dbeafe', max: 100_000 },
      { label: '100K – 500K', color: '#93c5fd', min: 100_000, max: 500_000 },
      { label: '500K – 2M', color: '#3b82f6', min: 500_000, max: 2_000_000 },
      { label: '2M – 5M', color: '#1d4ed8', min: 2_000_000, max: 5_000_000 },
      { label: '5M+', color: '#0f2442', min: 5_000_000 },
    ],
  },
  lays: {
    key: 'lays',
    label: 'Learning-Adjusted Years of Schooling (LAYS)',
    shortLabel: 'LAYS (Years)',
    unitLabel: 'Years',
    description: 'Combines quantity of schooling with quality of learning achieved.',
    formatValue: (val) => formatYears(val),
    thresholds: [
      { label: '< 5.0 yrs', color: '#dc2626', max: 5.0 },
      { label: '5.0 – 7.5 yrs', color: '#f59e0b', min: 5.0, max: 7.5 },
      { label: '7.5 – 10.0 yrs', color: '#14b8a6', min: 7.5, max: 10.0 },
      { label: '10.0 – 12.0 yrs', color: '#0d9488', min: 10.0, max: 12.0 },
      { label: '12.0+ yrs', color: '#065f46', min: 12.0 },
    ],
  },
  female_primary_ner: {
    key: 'female_primary_ner',
    label: 'Female Primary Net Enrolment Rate',
    shortLabel: 'Female Primary NER',
    unitLabel: '% of official primary age',
    description: 'Percentage of primary-school-age girls enrolled in primary education.',
    formatValue: (val) => formatPercent(val),
    thresholds: [
      { label: '< 70%', color: '#dc2626', max: 70 },
      { label: '70% – 85%', color: '#f59e0b', min: 70, max: 85 },
      { label: '85% – 92%', color: '#38bdf8', min: 85, max: 92 },
      { label: '92% – 97%', color: '#0284c7', min: 92, max: 97 },
      { label: '97%+', color: '#0f2442', min: 97 },
    ],
  },
  male_primary_ner: {
    key: 'male_primary_ner',
    label: 'Male Primary Net Enrolment Rate',
    shortLabel: 'Male Primary NER',
    unitLabel: '% of official primary age',
    description: 'Percentage of primary-school-age boys enrolled in primary education.',
    formatValue: (val) => formatPercent(val),
    thresholds: [
      { label: '< 70%', color: '#dc2626', max: 70 },
      { label: '70% – 85%', color: '#f59e0b', min: 70, max: 85 },
      { label: '85% – 92%', color: '#38bdf8', min: 85, max: 92 },
      { label: '92% – 97%', color: '#0284c7', min: 92, max: 97 },
      { label: '97%+', color: '#0f2442', min: 97 },
    ],
  },
  gender_parity_primary: {
    key: 'gender_parity_primary',
    label: 'Gender Parity Index (Primary NER)',
    shortLabel: 'Gender Parity (GPI)',
    unitLabel: 'Ratio (Female / Male)',
    description: 'Ratio of female to male primary net enrolment. 0.97–1.03 indicates parity.',
    formatValue: (val) => formatRatio(val),
    thresholds: [
      { label: '< 0.85 (Female disadvantage)', color: '#dc2626', max: 0.85 },
      { label: '0.85 – 0.96', color: '#f59e0b', min: 0.85, max: 0.97 },
      { label: '0.97 – 1.03 (Parity)', color: '#059669', min: 0.97, max: 1.03 },
      { label: '1.04+ (Male disadvantage)', color: '#3b82f6', min: 1.03 },
    ],
  },
  formal_education_share: {
    key: 'formal_education_share',
    label: 'Formal Education Share',
    shortLabel: 'Formal Share',
    unitLabel: '%',
    description: 'Share of school-age population participating in formal education.',
    formatValue: (val) => formatPercent(val),
    thresholds: [
      { label: '< 65%', color: '#dc2626', max: 65 },
      { label: '65% – 80%', color: '#f59e0b', min: 65, max: 80 },
      { label: '80% – 90%', color: '#2dd4bf', min: 80, max: 90 },
      { label: '90% – 96%', color: '#0d9488', min: 90, max: 96 },
      { label: '96%+', color: '#115e59', min: 96 },
    ],
  },
};

export function getColorForIndicatorValue(
  indicator: MapIndicatorKey,
  value: number | null | undefined
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return UNAVAILABLE_COLOR;
  }
  const config = MAP_INDICATOR_CONFIGS[indicator];
  for (const bucket of config.thresholds) {
    const meetsMin = bucket.min === undefined || value >= bucket.min;
    const meetsMax = bucket.max === undefined || value < bucket.max;
    if (meetsMin && meetsMax) {
      return bucket.color;
    }
  }
  return config.thresholds[config.thresholds.length - 1].color;
}
