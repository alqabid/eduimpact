from datetime import datetime, timezone
from typing import Any, Dict, Generic, List, Literal, Optional, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class ApiMeta(BaseModel):
    dataSourceType: Literal[
        "REPORTED",
        "DEMO_SAMPLE",
        "SIMULATED_DEMO",
        "MODEL_FORECAST",
        "STATISTICAL_SCORING",
        "UNAVAILABLE",
    ] = "REPORTED"
    sourceLabel: str = "EduImpact PostgreSQL & Analytics Engine"
    disclaimer: Optional[str] = None
    generatedAt: str = Field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat()
    )
    isMock: bool = False


class ApiResponse(BaseModel, Generic[T]):
    data: T
    meta: ApiMeta = Field(default_factory=ApiMeta)


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    databaseConnected: bool
    environment: str


class CoverageSummary(BaseModel):
    entitiesTotal: int
    countries: int
    regionsAndAggregates: int
    indicators: int
    observationsTotal: int
    nonNullObservations: int
    retentionDatasetAvailable: bool = False
    sustainabilityDatasetAvailable: bool = False


class CountryOut(BaseModel):
    iso3: str
    isoNumeric: str
    name: str
    region: str
    incomeGroup: str
    availableYears: List[int] = Field(default_factory=list)


class IndicatorOut(BaseModel):
    indicatorCode: str
    indicatorName: str
    category: str
    unit: str
    description: Optional[str] = None
    source: str


# ---------------- OVERVIEW ----------------

class OverviewSummaryStats(BaseModel):
    countriesAnalysed: int
    totalOutOfSchoolPopulation: Optional[float] = None
    averageLays: Optional[float] = None
    averagePrimaryGpi: Optional[float] = None
    averageFormalEducationShare: Optional[float] = None
    referenceYear: int


class MapCountryDatum(BaseModel):
    iso3: str
    isoNumeric: str
    countryName: str
    region: str
    year: int
    out_of_school_total: Optional[float] = None
    lays: Optional[float] = None
    female_primary_ner: Optional[float] = None
    male_primary_ner: Optional[float] = None
    gender_parity_primary: Optional[float] = None
    formal_education_share: Optional[float] = None


class EducationPriorityOut(BaseModel):
    id: str
    iso3: str
    countryName: str
    region: str
    priorityLevel: Literal["Critical", "High", "Moderate"]
    challengeTitle: str
    category: str
    supportingMetrics: List[Dict[str, str]]
    evidenceNote: str


class OverviewResponse(BaseModel):
    summary: OverviewSummaryStats
    mapData: List[MapCountryDatum]
    regionalOutOfSchool: List[Dict[str, Any]]
    laysComparison: List[Dict[str, Any]]
    genderOverview: List[Dict[str, Any]]
    formalEducationTrends: List[Dict[str, Any]]
    priorityHighlights: List[EducationPriorityOut]


# ---------------- ACCESS ----------------

class OutOfSchoolRecord(BaseModel):
    iso3: str
    countryName: str
    region: str
    year: int
    maleCount: Optional[float] = None
    femaleCount: Optional[float] = None
    totalCount: Optional[float] = None
    schoolAgePopulationDenominator: Optional[float] = None
    outOfSchoolRatePercent: Optional[float] = None
    formalEducationSharePercent: Optional[float] = None


class AccessModuleResponse(BaseModel):
    records: List[OutOfSchoolRecord]
    trends: List[Dict[str, Any]]


# ---------------- GENDER ----------------

class GenderRecord(BaseModel):
    iso3: str
    countryName: str
    region: str
    year: int
    femalePrimaryNer: Optional[float] = None
    malePrimaryNer: Optional[float] = None
    femaleSecondaryNer: Optional[float] = None
    maleSecondaryNer: Optional[float] = None
    femaleTertiaryGer: Optional[float] = None
    maleTertiaryGer: Optional[float] = None
    primaryGenderGap: Optional[float] = None
    secondaryGenderGap: Optional[float] = None
    tertiaryGenderGap: Optional[float] = None
    primaryGpi: Optional[float] = None
    secondaryGpi: Optional[float] = None
    tertiaryGpi: Optional[float] = None


class GenderModuleResponse(BaseModel):
    records: List[GenderRecord]
    trends: List[Dict[str, Any]]


# ---------------- LEARNING ----------------

class LearningRecord(BaseModel):
    iso3: str
    countryName: str
    region: str
    year: int
    lays: Optional[float] = None
    expectedYearsOfSchooling: Optional[float] = None
    learningQualityRatio: Optional[float] = None
    primaryNetEnrolmentPercent: Optional[float] = None
    formalEducationSharePercent: Optional[float] = None


class LearningModuleResponse(BaseModel):
    records: List[LearningRecord]
    regionalAverages: List[Dict[str, Any]]
    trends: List[Dict[str, Any]]


# ---------------- RETENTION ----------------

class RetentionModuleResponse(BaseModel):
    datasetAvailable: bool
    availabilityMessage: str
    requiredIndicators: List[str]
    records: List[Dict[str, Any]] = Field(default_factory=list)


# ---------------- PREDICTIONS & ML ----------------

class ModelRegistryInfo(BaseModel):
    modelKey: str
    modelName: str
    modelVersion: str
    artifactFilename: Optional[str] = None
    artifactExists: bool
    status: Literal["AVAILABLE", "EXPERIMENTAL", "UNAVAILABLE"]
    targetIndicator: str
    trainingCutoffYear: Optional[int] = None
    requiredInputFeatures: List[str]
    evaluationMetrics: Dict[str, Any] = Field(default_factory=dict)
    description: str


class PredictionRequest(BaseModel):
    iso3: str = Field(..., min_length=3, max_length=16)
    modelType: Literal[
        "out_of_school_forecast",
        "learning_outcome_experimental",
        "education_vulnerability",
    ] = "out_of_school_forecast"
    horizonYears: int = Field(default=3, ge=1, le=10)


class PredictionPointOut(BaseModel):
    year: int
    actualValue: Optional[float] = None
    predictedValue: Optional[float] = None
    lowerBound: Optional[float] = None
    upperBound: Optional[float] = None
    isForecast: bool


class PredictionOut(BaseModel):
    modelType: str
    modelName: str
    status: Literal["AVAILABLE", "EXPERIMENTAL", "UNAVAILABLE"]
    unavailableReason: Optional[str] = None
    iso3: str
    countryName: str
    targetIndicator: str
    unit: Literal["count", "years", "score"]
    horizonYears: int
    series: List[PredictionPointOut] = Field(default_factory=list)
    metrics: Dict[str, Any] = Field(default_factory=dict)
    methodologySummary: str
    limitations: List[str]
    trainedAt: Optional[str] = None


class VulnerabilityAssessmentOut(BaseModel):
    iso3: str
    countryName: str
    region: str
    year: int
    compositeScore: Optional[float] = None
    riskTier: Literal["Critical", "High", "Moderate", "Low", "Insufficient Data"]
    accessRiskComponent: Optional[float] = None
    genderRiskComponent: Optional[float] = None
    learningRiskComponent: Optional[float] = None
    dataCompletenessPercent: int


class PredictionsOverviewResponse(BaseModel):
    prediction: PredictionOut
    vulnerabilityRankings: List[VulnerabilityAssessmentOut]


# ---------------- RECOMMENDATIONS ----------------

class RecommendationOut(BaseModel):
    id: str
    iso3: str
    countryName: str
    category: str
    priority: Literal["Critical", "High", "Moderate"]
    title: str
    suggestedIntervention: str
    supportingStatistics: List[Dict[str, str]]
    evidenceBasis: str
    sdgAlignment: str


class RecommendationsResponse(BaseModel):
    priorities: List[EducationPriorityOut]
    recommendations: List[RecommendationOut]


# ---------------- RESOURCES (SDG 12) ----------------

class ResourceInventoryOut(BaseModel):
    id: str
    schoolName: str
    district: str
    iso3: str
    countryName: str
    materialType: str
    gradeLevel: str
    availableReusableUnits: int
    requiredUnits: int
    netBalance: int
    conditionRating: str
    lastAudited: str


class RedistributionOpportunityOut(BaseModel):
    id: str
    sourceSchoolId: str
    sourceSchoolName: str
    targetSchoolId: str
    targetSchoolName: str
    materialType: str
    recommendedTransferUnits: int
    estimatedCostSavingsUsd: float
    estimatedPaperWasteSavedKg: float
    distanceKm: int


class ResourcesResponse(BaseModel):
    inventories: List[ResourceInventoryOut]
    opportunities: List[RedistributionOpportunityOut]
    summary: Dict[str, Any]


class AllocationSimulationRequest(BaseModel):
    materialType: str = "ALL"
    maxDistanceKm: int = Field(default=500, ge=10, le=5000)
    prioritizeLowIncome: bool = True
    scenarioInventories: Optional[List[Dict[str, Any]]] = None


class AllocationSimulationResult(BaseModel):
    totalUnitsRedistributed: int
    shortageReductionPercent: float
    estimatedCostSavingsUsd: float
    estimatedCo2AvoidedKg: float
    estimatedPaperWasteSavedKg: float
    transfers: List[RedistributionOpportunityOut]
    isSimulatedDemo: bool = True


# ---------------- SUSTAINABILITY (SDG 12.8.1) ----------------

class SustainabilityResponse(BaseModel):
    datasetAvailable: bool
    availabilityMessage: str
    records: List[Dict[str, Any]] = Field(default_factory=list)


# ---------------- MATCHED INTERVENTIONS & SDG 12 PLANNER ----------------

FailureArchetype = Literal[
    "ACCESS_GAP",
    "RETENTION_LEAK",
    "QUALITY_TRAP",
    "GENDER_BARRIER",
    "READY_TO_SCALE",
    "INSUFFICIENT_DATA",
]


class CountryInterventionProfile(BaseModel):
    iso3: str
    countryName: str
    region: str
    referenceYear: Optional[int] = None
    failureType: FailureArchetype
    failureLabel: str
    efficiencyScore: Optional[float] = None
    priorityTier: Literal["Critical", "High", "Moderate", "Low", "Insufficient Data"]
    # Underlying metrics & transparent proxies
    formalEducationShare: Optional[float] = None
    ooscTotal: Optional[float] = None
    primaryNerAvg: Optional[float] = None
    secondaryNerAvg: Optional[float] = None
    retentionDropOffPp: Optional[float] = None  # Proxy: primary NER - secondary NER
    lays: Optional[float] = None
    lostLearningYears: Optional[float] = None  # 14.0 benchmark - lays
    primaryGpi: Optional[float] = None
    secondaryGpi: Optional[float] = None
    climateVulnerability: Optional[float] = None  # ND-GAIN 0-1 (higher = more vulnerable)
    climateReadiness: Optional[float] = None  # ND-GAIN 0-1 (higher = more ready)
    climateUrgencyScore: Optional[float] = None  # 0-100 derived urgency
    # Matched SDG 12 action
    matchedInterventionTitle: str
    matchedInterventionSummary: str
    whyThisPreventsWaste: str
    sdgTargets: List[str] = Field(default_factory=list)
    dataCompletenessPercent: int


class InterventionsOverviewResponse(BaseModel):
    archetypeCounts: Dict[str, int]
    countriesAnalysed: int
    ndgainCoverageCount: int
    methodologySummary: str
    proxiesAndLimitations: List[str]
    profiles: List[CountryInterventionProfile]


class InterventionPlanRequest(BaseModel):
    reusableKits: int = Field(default=50000, ge=100, le=5000000)
    sustainabilityCurriculaGrants: int = Field(default=25, ge=1, le=200)
    focusRegion: str = "ALL"
    targetArchetype: str = "ALL"
    prioritizeClimate: bool = True


class InterventionAllocationRow(BaseModel):
    iso3: str
    countryName: str
    region: str
    failureType: FailureArchetype
    failureLabel: str
    efficiencyScore: float
    climateUrgencyScore: Optional[float] = None
    allocatedKits: int
    curriculumGrantAssigned: bool
    estimatedStudentsReached: int
    estimatedSingleUseSetsAvoided: int
    matchedInterventionTitle: str


class InterventionPlanResponse(BaseModel):
    totalKitsAllocated: int
    totalCurriculaGrantsAssigned: int
    countriesTargeted: int
    estimatedStudentsReached: int
    estimatedSingleUseSetsAvoided: int
    estimatedPaperSavedKg: float
    climatePrioritySharePercent: float
    assumptions: List[str]
    allocations: List[InterventionAllocationRow]


# ---------------- CHATBOT ASSISTANT ----------------

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=600)
    countryIso3: Optional[str] = None


class ChatActionLink(BaseModel):
    label: str
    to: str


class ChatResponse(BaseModel):
    reply: str
    suggestedQuestions: List[str] = Field(default_factory=list)
    actions: List[ChatActionLink] = Field(default_factory=list)
