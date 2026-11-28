import type {
  AccessModuleResponse,
  AllocationSimulationRequest,
  AllocationSimulationResult,
  ApiMeta,
  ApiResponse,
  Country,
  DataSourceType,
  GenderModuleResponse,
  LearningModuleResponse,
  OverviewResponse,
  Prediction,
  PredictionPoint,
  PredictionRequest,
  PredictionsOverviewResponse,
  RecommendationsResponse,
  ResourcesResponse,
  RetentionModuleResponse,
  SustainabilityResponse,
} from '../types';
import {
  DEMO_COUNTRIES,
  DEMO_GENDER_2023,
  DEMO_LEARNING_2023,
  DEMO_OOS_2023,
  DEMO_PRIORITIES,
  DEMO_RECOMMENDATIONS,
  DEMO_VULNERABILITY_RANKINGS,
  SIMULATED_REDISTRIBUTION_OPPORTUNITIES,
  SIMULATED_RESOURCE_INVENTORIES,
} from './mockData';

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

function buildMeta(
  dataSourceType: DataSourceType = 'DEMO_SAMPLE',
  disclaimer?: string
): ApiMeta {
  return {
    dataSourceType,
    sourceLabel:
      dataSourceType === 'SIMULATED_DEMO'
        ? 'Simulated Demonstration Data (Mock API)'
        : dataSourceType === 'UNAVAILABLE'
          ? 'Supplementary Dataset Not Yet Connected'
          : 'Demonstration Sample Data (Mock API)',
    disclaimer:
      disclaimer ??
      'Backend API is running in demonstration mode. Connect the Python FastAPI backend via VITE_API_BASE_URL for live reported statistics.',
    generatedAt: new Date().toISOString(),
    isMock: true,
  };
}

function yearFactor(year: number): number {
  // Gentle historical progression for demo exploration across 2010-2020
  const offset = 2020 - year;
  return 1 + offset * 0.025;
}

export const mockApiService = {
  async getCountries(): Promise<ApiResponse<Country[]>> {
    await delay(150);
    return {
      data: DEMO_COUNTRIES,
      meta: buildMeta('DEMO_SAMPLE'),
    };
  },

  async getOverview(params: {
    country?: string;
    year?: number;
  }): Promise<ApiResponse<OverviewResponse>> {
    await delay(260);
    const year = params.year ?? 2020;
    const factor = yearFactor(year);
    const selectedCountry = params.country && params.country !== 'ALL' ? params.country : null;

    const scaledOos = DEMO_OOS_2023.map((r) => ({
      ...r,
      year,
      totalCount: r.totalCount !== null ? Math.round(r.totalCount * factor) : null,
      maleCount: r.maleCount !== null ? Math.round(r.maleCount * factor) : null,
      femaleCount: r.femaleCount !== null ? Math.round(r.femaleCount * factor) : null,
      formalEducationSharePercent:
        r.formalEducationSharePercent !== null
          ? Number(Math.max(40, r.formalEducationSharePercent - (2023 - year) * 0.6).toFixed(1))
          : null,
    }));

    const filteredOos = selectedCountry
      ? scaledOos.filter((r) => r.iso3 === selectedCountry)
      : scaledOos;

    const validOos = filteredOos.filter((r) => r.totalCount !== null);
    const totalOos = validOos.reduce((acc, r) => acc + (r.totalCount ?? 0), 0);

    const validLearning = DEMO_LEARNING_2023.filter(
      (r) => (!selectedCountry || r.iso3 === selectedCountry) && r.lays !== null
    );
    const avgLays =
      validLearning.length > 0
        ? Number(
            (
              validLearning.reduce((acc, r) => acc + (r.lays ?? 0), 0) /
              validLearning.length
            ).toFixed(2)
          )
        : null;

    const validGender = DEMO_GENDER_2023.filter(
      (r) => (!selectedCountry || r.iso3 === selectedCountry) && r.primaryGpi !== null
    );
    const avgGpi =
      validGender.length > 0
        ? Number(
            (
              validGender.reduce((acc, r) => acc + (r.primaryGpi ?? 0), 0) /
              validGender.length
            ).toFixed(3)
          )
        : null;

    const validFormal = filteredOos.filter((r) => r.formalEducationSharePercent !== null);
    const avgFormal =
      validFormal.length > 0
        ? Number(
            (
              validFormal.reduce((acc, r) => acc + (r.formalEducationSharePercent ?? 0), 0) /
              validFormal.length
            ).toFixed(1)
          )
        : null;

    const mapData = DEMO_COUNTRIES.map((c) => {
      const oos = scaledOos.find((x) => x.iso3 === c.iso3);
      const gen = DEMO_GENDER_2023.find((x) => x.iso3 === c.iso3);
      const lrn = DEMO_LEARNING_2023.find((x) => x.iso3 === c.iso3);
      return {
        iso3: c.iso3,
        isoNumeric: c.isoNumeric,
        countryName: c.name,
        region: c.region,
        year,
        out_of_school_total: oos?.totalCount ?? null,
        lays: lrn?.lays ?? null,
        female_primary_ner: gen?.femalePrimaryNer ?? null,
        male_primary_ner: gen?.malePrimaryNer ?? null,
        gender_parity_primary: gen?.primaryGpi ?? null,
        formal_education_share: oos?.formalEducationSharePercent ?? null,
      };
    });

    const regionTotals = new Map<string, number>();
    validOos.forEach((r) => {
      regionTotals.set(r.region, (regionTotals.get(r.region) ?? 0) + (r.totalCount ?? 0));
    });

    const regionalOutOfSchool = Array.from(regionTotals.entries())
      .map(([region, totalCount]) => ({ region, totalCount }))
      .sort((a, b) => b.totalCount - a.totalCount);

    const laysComparison = [...DEMO_LEARNING_2023]
      .filter((r) => r.lays !== null)
      .sort((a, b) => (b.lays ?? 0) - (a.lays ?? 0))
      .slice(0, 10)
      .map((r) => ({ countryName: r.countryName, iso3: r.iso3, lays: r.lays as number }));

    const genderOverview = [
      {
        level: 'Primary (NER %)',
        female: Number(
          (
            validGender.reduce((s, r) => s + (r.femalePrimaryNer ?? 0), 0) /
            Math.max(1, validGender.length)
          ).toFixed(1)
        ),
        male: Number(
          (
            validGender.reduce((s, r) => s + (r.malePrimaryNer ?? 0), 0) /
            Math.max(1, validGender.length)
          ).toFixed(1)
        ),
        measurementNote: 'Net Enrolment Rate (%)',
      },
      {
        level: 'Secondary (NER %)',
        female: Number(
          (
            validGender.reduce((s, r) => s + (r.femaleSecondaryNer ?? 0), 0) /
            Math.max(1, validGender.length)
          ).toFixed(1)
        ),
        male: Number(
          (
            validGender.reduce((s, r) => s + (r.maleSecondaryNer ?? 0), 0) /
            Math.max(1, validGender.length)
          ).toFixed(1)
        ),
        measurementNote: 'Net Enrolment Rate (%)',
      },
    ];

    const formalEducationTrends = [2016, 2017, 2018, 2019, 2020].map((y) => ({
      year: y,
      formalSharePercent: Number(((avgFormal ?? 88) - (2020 - y) * 0.7).toFixed(1)),
    }));

    return {
      data: {
        summary: {
          countriesAnalysed: validOos.length,
          totalOutOfSchoolPopulation: validOos.length > 0 ? totalOos : null,
          averageLays: avgLays,
          averagePrimaryGpi: avgGpi,
          averageFormalEducationShare: avgFormal,
          referenceYear: year,
        },
        mapData,
        regionalOutOfSchool,
        laysComparison,
        genderOverview,
        formalEducationTrends,
        priorityHighlights: selectedCountry
          ? DEMO_PRIORITIES.filter((p) => p.iso3 === selectedCountry)
          : DEMO_PRIORITIES.slice(0, 4),
      },
      meta: buildMeta('DEMO_SAMPLE'),
    };
  },

  async getAccessData(params: {
    country?: string;
    year?: number;
  }): Promise<ApiResponse<AccessModuleResponse>> {
    await delay(220);
    const year = params.year ?? 2023;
    const factor = yearFactor(year);
    const selected = params.country && params.country !== 'ALL' ? params.country : null;

    const records = DEMO_OOS_2023.filter((r) => !selected || r.iso3 === selected).map((r) => ({
      ...r,
      year,
      maleCount: r.maleCount !== null ? Math.round(r.maleCount * factor) : null,
      femaleCount: r.femaleCount !== null ? Math.round(r.femaleCount * factor) : null,
      totalCount: r.totalCount !== null ? Math.round(r.totalCount * factor) : null,
    }));

    const baseRecord = records.find((r) => r.totalCount !== null);
    const trends = [2019, 2020, 2021, 2022, 2023].map((y) => {
      const f = yearFactor(y);
      if (selected && !baseRecord) {
        return { year: y, maleCount: null, femaleCount: null, totalCount: null };
      }
      const sumMale = records.reduce((s, r) => s + (r.maleCount ?? 0), 0);
      const sumFemale = records.reduce((s, r) => s + (r.femaleCount ?? 0), 0);
      const ratio = f / factor;
      return {
        year: y,
        maleCount: Math.round(sumMale * ratio),
        femaleCount: Math.round(sumFemale * ratio),
        totalCount: Math.round((sumMale + sumFemale) * ratio),
      };
    });

    return {
      data: { records, trends },
      meta: buildMeta('DEMO_SAMPLE'),
    };
  },

  async getGenderData(params: {
    country?: string;
    year?: number;
  }): Promise<ApiResponse<GenderModuleResponse>> {
    await delay(220);
    const year = params.year ?? 2023;
    const selected = params.country && params.country !== 'ALL' ? params.country : null;
    const records = DEMO_GENDER_2023.filter((r) => !selected || r.iso3 === selected).map((r) => ({
      ...r,
      year,
    }));

    const valid = records.filter((r) => r.femalePrimaryNer !== null && r.malePrimaryNer !== null);
    const avgFp = valid.reduce((s, r) => s + (r.femalePrimaryNer ?? 0), 0) / Math.max(1, valid.length);
    const avgMp = valid.reduce((s, r) => s + (r.malePrimaryNer ?? 0), 0) / Math.max(1, valid.length);
    const avgFs = valid.reduce((s, r) => s + (r.femaleSecondaryNer ?? 0), 0) / Math.max(1, valid.length);
    const avgMs = valid.reduce((s, r) => s + (r.maleSecondaryNer ?? 0), 0) / Math.max(1, valid.length);

    const trends = [2019, 2020, 2021, 2022, 2023].map((y) => {
      const d = (2023 - y) * 0.5;
      const fp = Number((avgFp - d * 1.1).toFixed(1));
      const mp = Number((avgMp - d * 0.8).toFixed(1));
      return {
        year: y,
        femalePrimaryNer: valid.length ? fp : null,
        malePrimaryNer: valid.length ? mp : null,
        femaleSecondaryNer: valid.length ? Number((avgFs - d * 1.2).toFixed(1)) : null,
        maleSecondaryNer: valid.length ? Number((avgMs - d * 0.9).toFixed(1)) : null,
        primaryGpi: valid.length && mp > 0 ? Number((fp / mp).toFixed(3)) : null,
      };
    });

    return {
      data: { records, trends },
      meta: buildMeta('DEMO_SAMPLE'),
    };
  },

  async getLearningData(params: {
    country?: string;
    year?: number;
  }): Promise<ApiResponse<LearningModuleResponse>> {
    await delay(220);
    const year = params.year ?? 2023;
    const selected = params.country && params.country !== 'ALL' ? params.country : null;
    const records = DEMO_LEARNING_2023.filter((r) => !selected || r.iso3 === selected).map((r) => ({
      ...r,
      year,
    }));

    const regionMap = new Map<string, { sum: number; count: number }>();
    DEMO_LEARNING_2023.forEach((r) => {
      if (r.lays !== null) {
        const cur = regionMap.get(r.region) ?? { sum: 0, count: 0 };
        regionMap.set(r.region, { sum: cur.sum + r.lays, count: cur.count + 1 });
      }
    });

    const regionalAverages = Array.from(regionMap.entries())
      .map(([region, v]) => ({
        region,
        averageLays: Number((v.sum / v.count).toFixed(2)),
        countryCount: v.count,
      }))
      .sort((a, b) => b.averageLays - a.averageLays);

    const valid = records.filter((r) => r.lays !== null);
    const avgLays = valid.reduce((s, r) => s + (r.lays ?? 0), 0) / Math.max(1, valid.length);
    const avgExp =
      valid.reduce((s, r) => s + (r.expectedYearsOfSchooling ?? 0), 0) / Math.max(1, valid.length);

    const trends = [2019, 2020, 2021, 2022, 2023].map((y) => ({
      year: y,
      lays: valid.length ? Number((avgLays - (2023 - y) * 0.12).toFixed(2)) : null,
      expectedYears: valid.length ? Number((avgExp - (2023 - y) * 0.1).toFixed(2)) : null,
    }));

    return {
      data: { records, regionalAverages, trends },
      meta: buildMeta('DEMO_SAMPLE'),
    };
  },

  async getRetentionData(): Promise<ApiResponse<RetentionModuleResponse>> {
    await delay(200);
    return {
      data: {
        datasetAvailable: false,
        availabilityMessage:
          'The four initial EduImpact datasets do not include completion, primary-to-secondary transition, or dropout rate indicators. Retention statistics are intentionally withheld rather than inferred from out-of-school population counts.',
        requiredIndicators: [
          'Primary completion rate (% of relevant age group)',
          'Lower-secondary completion rate (%)',
          'Upper-secondary completion rate (%)',
          'Primary-to-secondary transition rate (%)',
          'Annual school dropout rate by grade (%)',
        ],
        records: [],
      },
      meta: buildMeta(
        'UNAVAILABLE',
        'Retention indicators require supplementary UNESCO UIS / national administrative datasets.'
      ),
    };
  },

  async postPrediction(
    req: PredictionRequest
  ): Promise<ApiResponse<PredictionsOverviewResponse>> {
    await delay(300);
    const countryObj = DEMO_COUNTRIES.find((c) => c.iso3 === req.iso3) ?? DEMO_COUNTRIES[0];
    const oos = DEMO_OOS_2023.find((r) => r.iso3 === countryObj.iso3);
    const lrn = DEMO_LEARNING_2023.find((r) => r.iso3 === countryObj.iso3);

    let prediction: Prediction;

    if (req.modelType === 'out_of_school_forecast') {
      if (!oos || oos.totalCount === null) {
        prediction = {
          modelType: req.modelType,
          modelName: 'Out-of-School Population Forecaster (Colab ML)',
          status: 'UNAVAILABLE',
          unavailableReason: `Insufficient historical out-of-school observations for ${countryObj.name} to generate a validated forecast.`,
          iso3: countryObj.iso3,
          countryName: countryObj.name,
          targetIndicator: 'Total Out-of-School Population (Count)',
          unit: 'count',
          horizonYears: req.horizonYears,
          series: [],
          metrics: { note: 'Model requires >= 4 consecutive reporting years.' },
          methodologySummary: 'Time-series regression / gradient boosted forecasting trained externally in Google Colab.',
          limitations: [
            'Forecasts reflect historical reporting patterns and do not account for sudden policy shocks.',
            'Future values are model estimates, never official reported statistics.',
          ],
        };
      } else {
        const base = oos.totalCount;
        const histYears = [2019, 2020, 2021, 2022, 2023];
        const series: PredictionPoint[] = histYears.map((y, idx) => {
          const actual = Math.round(base * (1 + (4 - idx) * 0.032));
          const fitted = Math.round(actual * (idx % 2 === 0 ? 1.015 : 0.988));
          return {
            year: y,
            actualValue: actual,
            predictedValue: fitted,
            lowerBound: null,
            upperBound: null,
            isForecast: false,
          };
        });
        for (let i = 1; i <= req.horizonYears; i++) {
          const y = 2023 + i;
          const est = Math.round(base * Math.pow(0.968, i));
          const band = Math.round(est * (0.045 * i));
          series.push({
            year: y,
            actualValue: null,
            predictedValue: est,
            lowerBound: Math.max(0, est - band),
            upperBound: est + band,
            isForecast: true,
          });
        }
        prediction = {
          modelType: req.modelType,
          modelName: 'Out-of-School Population Forecaster (Colab ML)',
          status: 'AVAILABLE',
          iso3: countryObj.iso3,
          countryName: countryObj.name,
          targetIndicator: 'Total Out-of-School Population (Count)',
          unit: 'count',
          horizonYears: req.horizonYears,
          series,
          metrics: {
            mae: Math.round(base * 0.018),
            rmse: Math.round(base * 0.024),
            r2: 0.91,
            mapePercent: 2.3,
          },
          methodologySummary:
            'Pre-trained Colab time-series model served via FastAPI. Combines historical out-of-school headcounts with formal education share trends.',
          limitations: [
            'Predictions are estimates with widening uncertainty bands over longer horizons.',
            'Does not incorporate unrecorded migration or emergency school closures.',
            'Output is a headcount estimate, not a population rate.',
          ],
          trainedAt: '2026-10-01',
        };
      }
    } else if (req.modelType === 'learning_outcome_experimental') {
      if (!lrn || lrn.lays === null || countryObj.iso3 === 'ETH' || countryObj.iso3 === 'NGA') {
        prediction = {
          modelType: req.modelType,
          modelName: 'Learning Outcome Predictor (Experimental)',
          status: 'UNAVAILABLE',
          unavailableReason: `Experimental LAYS prediction model is currently unavailable for ${countryObj.name} due to sparse harmonized learning assessment intervals.`,
          iso3: countryObj.iso3,
          countryName: countryObj.name,
          targetIndicator: 'Learning-Adjusted Years of Schooling (LAYS)',
          unit: 'years',
          horizonYears: req.horizonYears,
          series: [],
          metrics: { note: 'Validation threshold (R² >= 0.75) not yet met for this country.' },
          methodologySummary: 'Experimental supervised model linking enrolment, gender parity, and historical LAYS trajectories.',
          limitations: [
            'Experimental model: suppressed automatically when validation metrics fall below reliability thresholds.',
            'Learning assessments are conducted infrequently, limiting time-series granularity.',
          ],
        };
      } else {
        const base = lrn.lays;
        const series: PredictionPoint[] = [2019, 2020, 2021, 2022, 2023].map((y, idx) => {
          const actual = Number((base - (4 - idx) * 0.11).toFixed(2));
          return {
            year: y,
            actualValue: actual,
            predictedValue: Number((actual + (idx % 2 === 0 ? 0.08 : -0.06)).toFixed(2)),
            lowerBound: null,
            upperBound: null,
            isForecast: false,
          };
        });
        for (let i = 1; i <= req.horizonYears; i++) {
          const est = Number((base + i * 0.14).toFixed(2));
          series.push({
            year: 2023 + i,
            actualValue: null,
            predictedValue: est,
            lowerBound: Number((est - 0.25 * i).toFixed(2)),
            upperBound: Number((est + 0.25 * i).toFixed(2)),
            isForecast: true,
          });
        }
        prediction = {
          modelType: req.modelType,
          modelName: 'Learning Outcome Predictor (Experimental)',
          status: 'EXPERIMENTAL',
          iso3: countryObj.iso3,
          countryName: countryObj.name,
          targetIndicator: 'Learning-Adjusted Years of Schooling (LAYS)',
          unit: 'years',
          horizonYears: req.horizonYears,
          series,
          metrics: {
            mae: 0.21,
            rmse: 0.28,
            r2: 0.79,
            mapePercent: 3.1,
            note: 'Experimental — interpret with caution alongside national assessment cycles.',
          },
          methodologySummary:
            'Experimental Colab regression model estimating LAYS progression from historical learning quality and access indicators.',
          limitations: [
            'Experimental status: subject to ongoing validation as new Harmonized Learning Outcomes are released.',
            'Not a substitute for standardized national learning assessments.',
          ],
          trainedAt: '2026-10-05',
        };
      }
    } else {
      const v = DEMO_VULNERABILITY_RANKINGS.find((x) => x.iso3 === countryObj.iso3);
      prediction = {
        modelType: req.modelType,
        modelName: 'Education Vulnerability Analysis (Statistical Scoring)',
        status: v && v.compositeScore !== null ? 'AVAILABLE' : 'UNAVAILABLE',
        unavailableReason:
          !v || v.compositeScore === null
            ? `Insufficient multi-domain indicator coverage for ${countryObj.name} to compute a reliable vulnerability score.`
            : undefined,
        iso3: countryObj.iso3,
        countryName: countryObj.name,
        targetIndicator: 'Composite Vulnerability Score (0–100)',
        unit: 'score',
        horizonYears: req.horizonYears,
        series: [],
        metrics: {
          note: 'Deterministic weighted composite index (Access 40%, Gender 30%, Learning Quality 30%), not a black-box ML model.',
        },
        methodologySummary:
          'Statistical scoring framework combining normalized out-of-school burden, gender parity deviation, and LAYS deficit.',
        limitations: [
          'Statistical composite score; sensitive to missing sub-indicators.',
          'Higher scores indicate greater systemic vulnerability, not causal attribution.',
        ],
      };
    }

    return {
      data: {
        prediction,
        vulnerabilityRankings: DEMO_VULNERABILITY_RANKINGS,
      },
      meta: buildMeta(
        'DEMO_SAMPLE',
        'Demonstration forecast output. Connect FastAPI backend to retrieve live Colab-trained model inferences.'
      ),
    };
  },

  async getRecommendations(params: {
    country?: string;
    category?: string;
  }): Promise<ApiResponse<RecommendationsResponse>> {
    await delay(200);
    const selected = params.country && params.country !== 'ALL' ? params.country : null;
    const cat = params.category && params.category !== 'ALL' ? params.category : null;

    const priorities = DEMO_PRIORITIES.filter(
      (p) => (!selected || p.iso3 === selected) && (!cat || p.category === cat)
    );
    const recommendations = DEMO_RECOMMENDATIONS.filter(
      (r) => (!selected || r.iso3 === selected) && (!cat || r.category === cat)
    );

    return {
      data: { priorities, recommendations },
      meta: buildMeta('DEMO_SAMPLE'),
    };
  },

  async getResources(params: {
    country?: string;
  }): Promise<ApiResponse<ResourcesResponse>> {
    await delay(220);
    const selected = params.country && params.country !== 'ALL' ? params.country : null;
    const inventories = SIMULATED_RESOURCE_INVENTORIES.filter(
      (i) => !selected || i.iso3 === selected
    );
    const opportunities = SIMULATED_REDISTRIBUTION_OPPORTUNITIES.filter((o) => {
      if (!selected) return true;
      return inventories.some((inv) => inv.id === o.sourceSchoolId || inv.id === o.targetSchoolId);
    });

    const totalSurplusUnits = inventories
      .filter((i) => i.netBalance > 0)
      .reduce((s, i) => s + i.netBalance, 0);
    const totalShortageUnits = inventories
      .filter((i) => i.netBalance < 0)
      .reduce((s, i) => s + Math.abs(i.netBalance), 0);
    const matched = opportunities.reduce((s, o) => s + o.recommendedTransferUnits, 0);

    return {
      data: {
        inventories,
        opportunities,
        summary: {
          totalSchoolsAudited: inventories.length,
          totalSurplusUnits,
          totalShortageUnits,
          potentialMatchRatePercent:
            totalShortageUnits > 0
              ? Number(Math.min(100, (matched / totalShortageUnits) * 100).toFixed(1))
              : 0,
        },
      },
      meta: buildMeta(
        'SIMULATED_DEMO',
        'Simulated Demonstration Data: The initial education datasets do not contain school textbook inventories. These records demonstrate SDG 12 redistribution workflows.'
      ),
    };
  },

  async simulateAllocation(
    req: AllocationSimulationRequest
  ): Promise<ApiResponse<AllocationSimulationResult>> {
    await delay(280);
    const filtered = SIMULATED_REDISTRIBUTION_OPPORTUNITIES.filter((o) => {
      const typeOk = req.materialType === 'ALL' || o.materialType === req.materialType;
      const distOk = o.distanceKm <= req.maxDistanceKm;
      return typeOk && distOk;
    });

    const totalUnits = filtered.reduce((s, o) => s + o.recommendedTransferUnits, 0);
    const totalSavings = filtered.reduce((s, o) => s + o.estimatedCostSavingsUsd, 0);
    const totalPaperKg = filtered.reduce((s, o) => s + o.estimatedPaperWasteSavedKg, 0);
    const totalShortagePool = SIMULATED_RESOURCE_INVENTORIES.filter(
      (i) =>
        i.netBalance < 0 &&
        (req.materialType === 'ALL' || i.materialType === req.materialType)
    ).reduce((s, i) => s + Math.abs(i.netBalance), 0);

    return {
      data: {
        totalUnitsRedistributed: totalUnits,
        shortageReductionPercent:
          totalShortagePool > 0
            ? Number(Math.min(100, (totalUnits / totalShortagePool) * 100).toFixed(1))
            : 0,
        estimatedCostSavingsUsd: totalSavings,
        estimatedCo2AvoidedKg: Math.round(totalPaperKg * 1.85),
        estimatedPaperWasteSavedKg: totalPaperKg,
        transfers: filtered,
        isSimulatedDemo: true,
      },
      meta: buildMeta(
        'SIMULATED_DEMO',
        'Simulated Allocation Result: Calculated from demonstration school inventory records.'
      ),
    };
  },

  async getSustainabilityEducation(): Promise<ApiResponse<SustainabilityResponse>> {
    await delay(200);
    return {
      data: {
        datasetAvailable: false,
        availabilityMessage:
          'SDG 12.8.1 country-level reporting (Education for Sustainable Development & Global Citizenship Education across policies, curricula, teacher training, and assessments) requires an external UNESCO SDG 12.8.1 dataset not yet connected to the backend.',
        records: [],
      },
      meta: buildMeta(
        'UNAVAILABLE',
        'Awaiting SDG 12.8.1 supplementary dataset integration.'
      ),
    };
  },
};
