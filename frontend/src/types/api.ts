import type {
  AllocationSimulationResult,
  Country,
  DataSourceType,
  EducationPriority,
  GenderAnalysis,
  LearningAnalysis,
  MapIndicatorKey,
  OutOfSchoolStatistics,
  Prediction,
  PredictionModelType,
  Recommendation,
  RedistributionOpportunity,
  ResourceInventory,
  RetentionAnalysis,
  SustainabilityEducationRecord,
  VulnerabilityAssessment,
} from './education';

export interface ApiMeta {
  dataSourceType: DataSourceType;
  sourceLabel: string;
  disclaimer?: string;
  generatedAt: string;
  isMock: boolean;
}

export interface ApiResponse<T> {
  data: T;
  meta: ApiMeta;
}

export interface OverviewSummaryStats {
  countriesAnalysed: number;
  totalOutOfSchoolPopulation: number | null;
  averageLays: number | null;
  averagePrimaryGpi: number | null;
  averageFormalEducationShare: number | null;
  referenceYear: number;
}

export interface MapCountryDatum {
  iso3: string;
  isoNumeric: string;
  countryName: string;
  region: string;
  year: number;
  out_of_school_total: number | null;
  lays: number | null;
  female_primary_ner: number | null;
  male_primary_ner: number | null;
  gender_parity_primary: number | null;
  formal_education_share: number | null;
}

export interface OverviewResponse {
  summary: OverviewSummaryStats;
  mapData: MapCountryDatum[];
  regionalOutOfSchool: { region: string; totalCount: number }[];
  laysComparison: { countryName: string; iso3: string; lays: number }[];
  genderOverview: {
    level: string;
    female: number;
    male: number;
    measurementNote: string;
  }[];
  formalEducationTrends: { year: number; formalSharePercent: number }[];
  priorityHighlights: EducationPriority[];
}

export interface AccessModuleResponse {
  records: OutOfSchoolStatistics[];
  trends: {
    year: number;
    maleCount: number | null;
    femaleCount: number | null;
    totalCount: number | null;
  }[];
}

export interface GenderModuleResponse {
  records: GenderAnalysis[];
  trends: {
    year: number;
    femalePrimaryNer: number | null;
    malePrimaryNer: number | null;
    femaleSecondaryNer: number | null;
    maleSecondaryNer: number | null;
    primaryGpi: number | null;
  }[];
}

export interface LearningModuleResponse {
  records: LearningAnalysis[];
  regionalAverages: {
    region: string;
    averageLays: number;
    countryCount: number;
  }[];
  trends: {
    year: number;
    lays: number | null;
    expectedYears: number | null;
  }[];
}

export interface RetentionModuleResponse {
  datasetAvailable: boolean;
  availabilityMessage: string;
  requiredIndicators: string[];
  records: RetentionAnalysis[];
}

export interface PredictionRequest {
  iso3: string;
  modelType: PredictionModelType;
  horizonYears: number;
}

export interface PredictionsOverviewResponse {
  prediction: Prediction;
  vulnerabilityRankings: VulnerabilityAssessment[];
}

export interface RecommendationsResponse {
  priorities: EducationPriority[];
  recommendations: Recommendation[];
}

export interface ResourcesResponse {
  inventories: ResourceInventory[];
  opportunities: RedistributionOpportunity[];
  summary: {
    totalSchoolsAudited: number;
    totalSurplusUnits: number;
    totalShortageUnits: number;
    potentialMatchRatePercent: number;
  };
}

export interface AllocationSimulationRequest {
  materialType: string;
  maxDistanceKm: number;
  prioritizeLowIncome: boolean;
  scenarioInventories?: ResourceInventory[];
}

export interface SustainabilityResponse {
  datasetAvailable: boolean;
  availabilityMessage: string;
  records: SustainabilityEducationRecord[];
}

export type { Country, MapIndicatorKey, AllocationSimulationResult };

export type FailureArchetype =
  | 'ACCESS_GAP'
  | 'RETENTION_LEAK'
  | 'QUALITY_TRAP'
  | 'GENDER_BARRIER'
  | 'READY_TO_SCALE'
  | 'INSUFFICIENT_DATA';

export interface CountryInterventionProfile {
  iso3: string;
  countryName: string;
  region: string;
  referenceYear: number | null;
  failureType: FailureArchetype;
  failureLabel: string;
  efficiencyScore: number | null;
  priorityTier: 'Critical' | 'High' | 'Moderate' | 'Low' | 'Insufficient Data';
  formalEducationShare: number | null;
  ooscTotal: number | null;
  primaryNerAvg: number | null;
  secondaryNerAvg: number | null;
  retentionDropOffPp: number | null;
  lays: number | null;
  lostLearningYears: number | null;
  primaryGpi: number | null;
  secondaryGpi: number | null;
  climateVulnerability: number | null;
  climateReadiness: number | null;
  climateUrgencyScore: number | null;
  matchedInterventionTitle: string;
  matchedInterventionSummary: string;
  whyThisPreventsWaste: string;
  sdgTargets: string[];
  dataCompletenessPercent: number;
}

export interface InterventionsOverviewResponse {
  archetypeCounts: Record<string, number>;
  countriesAnalysed: number;
  ndgainCoverageCount: number;
  methodologySummary: string;
  proxiesAndLimitations: string[];
  profiles: CountryInterventionProfile[];
}

export interface InterventionPlanRequest {
  reusableKits: number;
  sustainabilityCurriculaGrants: number;
  focusRegion: string;
  targetArchetype: string;
  prioritizeClimate: boolean;
}

export interface InterventionAllocationRow {
  iso3: string;
  countryName: string;
  region: string;
  failureType: FailureArchetype;
  failureLabel: string;
  efficiencyScore: number;
  climateUrgencyScore: number | null;
  allocatedKits: number;
  curriculumGrantAssigned: boolean;
  estimatedStudentsReached: number;
  estimatedSingleUseSetsAvoided: number;
  matchedInterventionTitle: string;
}

export interface InterventionPlanResponse {
  totalKitsAllocated: number;
  totalCurriculaGrantsAssigned: number;
  countriesTargeted: number;
  estimatedStudentsReached: number;
  estimatedSingleUseSetsAvoided: number;
  estimatedPaperSavedKg: number;
  climatePrioritySharePercent: number;
  assumptions: string[];
  allocations: InterventionAllocationRow[];
}

export interface ChatActionLink {
  label: string;
  to: string;
}

export interface ChatRequest {
  message: string;
  countryIso3?: string;
}

export interface ChatResponse {
  reply: string;
  suggestedQuestions: string[];
  actions: ChatActionLink[];
}
