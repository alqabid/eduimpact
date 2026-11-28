export type DataSourceType =
  | 'REPORTED'
  | 'DEMO_SAMPLE'
  | 'SIMULATED_DEMO'
  | 'MODEL_FORECAST'
  | 'STATISTICAL_SCORING'
  | 'UNAVAILABLE';

export type RegionName =
  | 'Sub-Saharan Africa'
  | 'South Asia'
  | 'East Asia & Pacific'
  | 'Latin America & Caribbean'
  | 'Middle East & North Africa'
  | 'Europe & Central Asia'
  | 'North America';

export interface Country {
  iso3: string;
  isoNumeric: string;
  name: string;
  region: RegionName;
  incomeGroup: 'Low income' | 'Lower middle income' | 'Upper middle income' | 'High income';
  availableYears: number[];
}

export type MapIndicatorKey =
  | 'out_of_school_total'
  | 'lays'
  | 'female_primary_ner'
  | 'male_primary_ner'
  | 'gender_parity_primary'
  | 'formal_education_share';

export interface EducationIndicator {
  key: string;
  name: string;
  unit: 'count' | 'percent' | 'years' | 'ratio' | 'score';
  measurementType: string;
  description: string;
  sourceDataset: string;
}

export interface EducationObservation {
  iso3: string;
  countryName: string;
  year: number;
  indicatorKey: string;
  value: number | null;
  unit: 'count' | 'percent' | 'years' | 'ratio' | 'score';
  isEstimated?: boolean;
}

export interface OutOfSchoolStatistics {
  iso3: string;
  countryName: string;
  region: RegionName;
  year: number;
  /** Population count — NOT a percentage */
  maleCount: number | null;
  /** Population count — NOT a percentage */
  femaleCount: number | null;
  /** Population count — NOT a percentage */
  totalCount: number | null;
  /** Optional denominator; rates are only computed when non-null */
  schoolAgePopulationDenominator: number | null;
  /** Computed only when schoolAgePopulationDenominator is provided */
  outOfSchoolRatePercent: number | null;
  formalEducationSharePercent: number | null;
}

export interface GenderAnalysis {
  iso3: string;
  countryName: string;
  region: RegionName;
  year: number;
  /** Primary Net Enrolment Rate (%) */
  femalePrimaryNer: number | null;
  malePrimaryNer: number | null;
  /** Secondary Net Enrolment Rate (%) */
  femaleSecondaryNer: number | null;
  maleSecondaryNer: number | null;
  /** Tertiary Gross Enrolment Ratio (%) — distinct from NER */
  femaleTertiaryGer: number | null;
  maleTertiaryGer: number | null;
  /** Calculated as female - male (percentage points) */
  primaryGenderGap: number | null;
  secondaryGenderGap: number | null;
  tertiaryGenderGap: number | null;
  /** Calculated as female / male */
  primaryGpi: number | null;
  secondaryGpi: number | null;
  tertiaryGpi: number | null;
}

export interface LearningAnalysis {
  iso3: string;
  countryName: string;
  region: RegionName;
  year: number;
  /** Learning-Adjusted Years of Schooling */
  lays: number | null;
  /** Expected Years of Schooling (for comparison when available) */
  expectedYearsOfSchooling: number | null;
  /** Harmonized test score or learning component if available */
  learningQualityRatio: number | null;
  /** Linked access indicator for access-vs-learning comparison */
  primaryNetEnrolmentPercent: number | null;
  formalEducationSharePercent: number | null;
}

export interface RetentionAnalysis {
  iso3: string;
  countryName: string;
  region: RegionName;
  year: number;
  primaryCompletionRate: number | null;
  lowerSecondaryCompletionRate: number | null;
  upperSecondaryCompletionRate: number | null;
  primaryToSecondaryTransitionRate: number | null;
  dropoutRate: number | null;
  dataAvailable: boolean;
}

export type PredictionModelType =
  | 'out_of_school_forecast'
  | 'learning_outcome_experimental'
  | 'education_vulnerability';

export interface PredictionPoint {
  year: number;
  actualValue: number | null;
  predictedValue: number | null;
  lowerBound: number | null;
  upperBound: number | null;
  isForecast: boolean;
}

export interface ModelEvaluationMetrics {
  mae?: number | null;
  rmse?: number | null;
  r2?: number | null;
  mapePercent?: number | null;
  note?: string;
}

export interface Prediction {
  modelType: PredictionModelType;
  modelName: string;
  status: 'AVAILABLE' | 'EXPERIMENTAL' | 'UNAVAILABLE';
  unavailableReason?: string;
  iso3: string;
  countryName: string;
  targetIndicator: string;
  unit: 'count' | 'years' | 'score';
  horizonYears: number;
  series: PredictionPoint[];
  metrics: ModelEvaluationMetrics;
  methodologySummary: string;
  limitations: string[];
  trainedAt?: string;
}

export interface VulnerabilityAssessment {
  iso3: string;
  countryName: string;
  region: RegionName;
  year: number;
  compositeScore: number | null;
  riskTier: 'Critical' | 'High' | 'Moderate' | 'Low' | 'Insufficient Data';
  accessRiskComponent: number | null;
  genderRiskComponent: number | null;
  learningRiskComponent: number | null;
  dataCompletenessPercent: number;
}

export type RecommendationCategory =
  | 'Education access'
  | 'Gender equality'
  | 'Learning quality'
  | 'Education retention'
  | 'Resource efficiency'
  | 'Sustainability education';

export interface EducationPriority {
  id: string;
  iso3: string;
  countryName: string;
  region: RegionName;
  priorityLevel: 'Critical' | 'High' | 'Moderate';
  challengeTitle: string;
  category: RecommendationCategory;
  supportingMetrics: { label: string; value: string }[];
  evidenceNote: string;
}

export interface Recommendation {
  id: string;
  iso3: string;
  countryName: string;
  category: RecommendationCategory;
  priority: 'Critical' | 'High' | 'Moderate';
  title: string;
  suggestedIntervention: string;
  supportingStatistics: { label: string; value: string }[];
  evidenceBasis: string;
  sdgAlignment: string;
}

export interface ResourceInventory {
  id: string;
  schoolName: string;
  district: string;
  iso3: string;
  countryName: string;
  materialType: 'Primary Textbooks' | 'Secondary STEM Kits' | 'Digital Tablets' | 'Sustainability Workbooks';
  gradeLevel: string;
  availableReusableUnits: number;
  requiredUnits: number;
  /** Positive = surplus, Negative = shortage */
  netBalance: number;
  conditionRating: 'Excellent' | 'Good' | 'Fair';
  lastAudited: string;
}

export interface RedistributionOpportunity {
  id: string;
  sourceSchoolId: string;
  sourceSchoolName: string;
  targetSchoolId: string;
  targetSchoolName: string;
  materialType: string;
  recommendedTransferUnits: number;
  estimatedCostSavingsUsd: number;
  estimatedPaperWasteSavedKg: number;
  distanceKm: number;
}

export interface AllocationSimulationResult {
  totalUnitsRedistributed: number;
  shortageReductionPercent: number;
  estimatedCostSavingsUsd: number;
  estimatedCo2AvoidedKg: number;
  estimatedPaperWasteSavedKg: number;
  transfers: RedistributionOpportunity[];
  isSimulatedDemo: boolean;
}

export interface SustainabilityEducationRecord {
  iso3: string;
  countryName: string;
  region: RegionName;
  year: number;
  /** SDG 12.8.1 sub-dimensions (0 to 100 or 0 to 1 index) */
  nationalPolicyScore: number | null;
  curriculaIntegrationScore: number | null;
  teacherEducationScore: number | null;
  studentAssessmentScore: number | null;
  overallSdg1281Index: number | null;
  dataAvailable: boolean;
}
