import type {
  Country,
  EducationPriority,
  GenderAnalysis,
  LearningAnalysis,
  OutOfSchoolStatistics,
  Recommendation,
  RedistributionOpportunity,
  ResourceInventory,
  VulnerabilityAssessment,
} from '../types';

/**
 * IMPORTANT:
 * All records in this file are DEMONSTRATION SAMPLE DATA used solely to power
 * the frontend UI when the FastAPI backend is not connected.
 * Notice that several countries intentionally contain `null` fields for specific
 * indicators/years to verify graceful unavailable-data handling.
 */

export const DEMO_COUNTRIES: Country[] = [
  { iso3: 'NGA', isoNumeric: '566', name: 'Nigeria', region: 'Sub-Saharan Africa', incomeGroup: 'Lower middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'IND', isoNumeric: '356', name: 'India', region: 'South Asia', incomeGroup: 'Lower middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'PAK', isoNumeric: '586', name: 'Pakistan', region: 'South Asia', incomeGroup: 'Lower middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'ETH', isoNumeric: '231', name: 'Ethiopia', region: 'Sub-Saharan Africa', incomeGroup: 'Low income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'KEN', isoNumeric: '404', name: 'Kenya', region: 'Sub-Saharan Africa', incomeGroup: 'Lower middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'GHA', isoNumeric: '288', name: 'Ghana', region: 'Sub-Saharan Africa', incomeGroup: 'Lower middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'BGD', isoNumeric: '050', name: 'Bangladesh', region: 'South Asia', incomeGroup: 'Lower middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'IDN', isoNumeric: '360', name: 'Indonesia', region: 'East Asia & Pacific', incomeGroup: 'Upper middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'VNM', isoNumeric: '704', name: 'Vietnam', region: 'East Asia & Pacific', incomeGroup: 'Lower middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'BRA', isoNumeric: '076', name: 'Brazil', region: 'Latin America & Caribbean', incomeGroup: 'Upper middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'COL', isoNumeric: '170', name: 'Colombia', region: 'Latin America & Caribbean', incomeGroup: 'Upper middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'PER', isoNumeric: '604', name: 'Peru', region: 'Latin America & Caribbean', incomeGroup: 'Upper middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'EGY', isoNumeric: '818', name: 'Egypt', region: 'Middle East & North Africa', incomeGroup: 'Lower middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'MAR', isoNumeric: '504', name: 'Morocco', region: 'Middle East & North Africa', incomeGroup: 'Lower middle income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'POL', isoNumeric: '616', name: 'Poland', region: 'Europe & Central Asia', incomeGroup: 'High income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'DEU', isoNumeric: '276', name: 'Germany', region: 'Europe & Central Asia', incomeGroup: 'High income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'CAN', isoNumeric: '124', name: 'Canada', region: 'North America', incomeGroup: 'High income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'USA', isoNumeric: '840', name: 'United States', region: 'North America', incomeGroup: 'High income', availableYears: [2019, 2020, 2021, 2022, 2023] },
  { iso3: 'TCD', isoNumeric: '148', name: 'Chad', region: 'Sub-Saharan Africa', incomeGroup: 'Low income', availableYears: [2019, 2020, 2021, 2022] },
  { iso3: 'AFG', isoNumeric: '004', name: 'Afghanistan', region: 'South Asia', incomeGroup: 'Low income', availableYears: [2019, 2020, 2021] },
];

export const DEMO_OOS_2023: OutOfSchoolStatistics[] = [
  { iso3: 'NGA', countryName: 'Nigeria', region: 'Sub-Saharan Africa', year: 2023, maleCount: 4_820_000, femaleCount: 5_410_000, totalCount: 10_230_000, schoolAgePopulationDenominator: null, outOfSchoolRatePercent: null, formalEducationSharePercent: 68.4 },
  { iso3: 'IND', countryName: 'India', region: 'South Asia', year: 2023, maleCount: 3_110_000, femaleCount: 3_490_000, totalCount: 6_600_000, schoolAgePopulationDenominator: 254_000_000, outOfSchoolRatePercent: 2.6, formalEducationSharePercent: 93.2 },
  { iso3: 'PAK', countryName: 'Pakistan', region: 'South Asia', year: 2023, maleCount: 3_620_000, femaleCount: 4_390_000, totalCount: 8_010_000, schoolAgePopulationDenominator: 56_800_000, outOfSchoolRatePercent: 14.1, formalEducationSharePercent: 72.5 },
  { iso3: 'ETH', countryName: 'Ethiopia', region: 'Sub-Saharan Africa', year: 2023, maleCount: 1_940_000, femaleCount: 2_210_000, totalCount: 4_150_000, schoolAgePopulationDenominator: null, outOfSchoolRatePercent: null, formalEducationSharePercent: 74.1 },
  { iso3: 'KEN', countryName: 'Kenya', region: 'Sub-Saharan Africa', year: 2023, maleCount: 412_000, femaleCount: 438_000, totalCount: 850_000, schoolAgePopulationDenominator: 15_200_000, outOfSchoolRatePercent: 5.6, formalEducationSharePercent: 89.4 },
  { iso3: 'GHA', countryName: 'Ghana', region: 'Sub-Saharan Africa', year: 2023, maleCount: 285_000, femaleCount: 295_000, totalCount: 580_000, schoolAgePopulationDenominator: 9_800_000, outOfSchoolRatePercent: 5.9, formalEducationSharePercent: 87.8 },
  { iso3: 'BGD', countryName: 'Bangladesh', region: 'South Asia', year: 2023, maleCount: 1_120_000, femaleCount: 980_000, totalCount: 2_100_000, schoolAgePopulationDenominator: 38_400_000, outOfSchoolRatePercent: 5.5, formalEducationSharePercent: 89.1 },
  { iso3: 'IDN', countryName: 'Indonesia', region: 'East Asia & Pacific', year: 2023, maleCount: 960_000, femaleCount: 890_000, totalCount: 1_850_000, schoolAgePopulationDenominator: 54_200_000, outOfSchoolRatePercent: 3.4, formalEducationSharePercent: 92.6 },
  { iso3: 'VNM', countryName: 'Vietnam', region: 'East Asia & Pacific', year: 2023, maleCount: 145_000, femaleCount: 132_000, totalCount: 277_000, schoolAgePopulationDenominator: 18_600_000, outOfSchoolRatePercent: 1.5, formalEducationSharePercent: 95.8 },
  { iso3: 'BRA', countryName: 'Brazil', region: 'Latin America & Caribbean', year: 2023, maleCount: 640_000, femaleCount: 580_000, totalCount: 1_220_000, schoolAgePopulationDenominator: 42_100_000, outOfSchoolRatePercent: 2.9, formalEducationSharePercent: 94.1 },
  { iso3: 'COL', countryName: 'Colombia', region: 'Latin America & Caribbean', year: 2023, maleCount: 198_000, femaleCount: 184_000, totalCount: 382_000, schoolAgePopulationDenominator: 10_400_000, outOfSchoolRatePercent: 3.7, formalEducationSharePercent: 91.9 },
  { iso3: 'PER', countryName: 'Peru', region: 'Latin America & Caribbean', year: 2023, maleCount: 112_000, femaleCount: 118_000, totalCount: 230_000, schoolAgePopulationDenominator: 7_100_000, outOfSchoolRatePercent: 3.2, formalEducationSharePercent: 93.4 },
  { iso3: 'EGY', countryName: 'Egypt', region: 'Middle East & North Africa', year: 2023, maleCount: 310_000, femaleCount: 345_000, totalCount: 655_000, schoolAgePopulationDenominator: 24_800_000, outOfSchoolRatePercent: 2.6, formalEducationSharePercent: 93.0 },
  { iso3: 'MAR', countryName: 'Morocco', region: 'Middle East & North Africa', year: 2023, maleCount: 165_000, femaleCount: 192_000, totalCount: 357_000, schoolAgePopulationDenominator: 7_900_000, outOfSchoolRatePercent: 4.5, formalEducationSharePercent: 89.7 },
  { iso3: 'POL', countryName: 'Poland', region: 'Europe & Central Asia', year: 2023, maleCount: 28_000, femaleCount: 26_000, totalCount: 54_000, schoolAgePopulationDenominator: 5_200_000, outOfSchoolRatePercent: 1.0, formalEducationSharePercent: 98.2 },
  { iso3: 'DEU', countryName: 'Germany', region: 'Europe & Central Asia', year: 2023, maleCount: 41_000, femaleCount: 38_000, totalCount: 79_000, schoolAgePopulationDenominator: 9_600_000, outOfSchoolRatePercent: 0.8, formalEducationSharePercent: 98.6 },
  { iso3: 'CAN', countryName: 'Canada', region: 'North America', year: 2023, maleCount: 19_000, femaleCount: 18_000, totalCount: 37_000, schoolAgePopulationDenominator: 5_100_000, outOfSchoolRatePercent: 0.7, formalEducationSharePercent: 98.9 },
  { iso3: 'USA', countryName: 'United States', region: 'North America', year: 2023, maleCount: 215_000, femaleCount: 205_000, totalCount: 420_000, schoolAgePopulationDenominator: 53_200_000, outOfSchoolRatePercent: 0.8, formalEducationSharePercent: 98.5 },
  { iso3: 'TCD', countryName: 'Chad', region: 'Sub-Saharan Africa', year: 2023, maleCount: null, femaleCount: null, totalCount: null, schoolAgePopulationDenominator: null, outOfSchoolRatePercent: null, formalEducationSharePercent: null },
  { iso3: 'AFG', countryName: 'Afghanistan', region: 'South Asia', year: 2023, maleCount: null, femaleCount: null, totalCount: null, schoolAgePopulationDenominator: null, outOfSchoolRatePercent: null, formalEducationSharePercent: null },
];

function computeGap(f: number | null, m: number | null): number | null {
  if (f === null || m === null) return null;
  return Number((f - m).toFixed(2));
}

function computeGpi(f: number | null, m: number | null): number | null {
  if (f === null || m === null || m === 0) return null;
  return Number((f / m).toFixed(3));
}

function makeGender(
  iso3: string,
  countryName: string,
  region: GenderAnalysis['region'],
  year: number,
  fp: number | null,
  mp: number | null,
  fs: number | null,
  ms: number | null,
  ft: number | null,
  mt: number | null
): GenderAnalysis {
  return {
    iso3,
    countryName,
    region,
    year,
    femalePrimaryNer: fp,
    malePrimaryNer: mp,
    femaleSecondaryNer: fs,
    maleSecondaryNer: ms,
    femaleTertiaryGer: ft,
    maleTertiaryGer: mt,
    primaryGenderGap: computeGap(fp, mp),
    secondaryGenderGap: computeGap(fs, ms),
    tertiaryGenderGap: computeGap(ft, mt),
    primaryGpi: computeGpi(fp, mp),
    secondaryGpi: computeGpi(fs, ms),
    tertiaryGpi: computeGpi(ft, mt),
  };
}

export const DEMO_GENDER_2023: GenderAnalysis[] = [
  makeGender('NGA', 'Nigeria', 'Sub-Saharan Africa', 2023, 64.2, 71.8, 41.5, 47.9, 10.2, 13.8),
  makeGender('IND', 'India', 'South Asia', 2023, 94.8, 94.1, 74.2, 75.1, 32.4, 30.8),
  makeGender('PAK', 'Pakistan', 'South Asia', 2023, 63.4, 74.9, 36.8, 44.2, 11.4, 13.1),
  makeGender('ETH', 'Ethiopia', 'Sub-Saharan Africa', 2023, 76.5, 81.2, 34.2, 37.8, null, null),
  makeGender('KEN', 'Kenya', 'Sub-Saharan Africa', 2023, 89.2, 88.9, 68.4, 67.2, 14.8, 17.5),
  makeGender('GHA', 'Ghana', 'Sub-Saharan Africa', 2023, 88.4, 87.9, 65.1, 64.8, 19.2, 20.6),
  makeGender('BGD', 'Bangladesh', 'South Asia', 2023, 93.1, 90.8, 69.5, 63.4, 21.6, 24.9),
  makeGender('IDN', 'Indonesia', 'East Asia & Pacific', 2023, 93.8, 94.2, 81.4, 80.1, 44.2, 38.9),
  makeGender('VNM', 'Vietnam', 'East Asia & Pacific', 2023, 97.4, 97.6, 88.9, 86.2, 36.1, 30.4),
  makeGender('BRA', 'Brazil', 'Latin America & Caribbean', 2023, 95.6, 95.8, 84.7, 81.9, 64.8, 49.2),
  makeGender('COL', 'Colombia', 'Latin America & Caribbean', 2023, 93.4, 93.7, 81.2, 78.4, 62.1, 51.4),
  makeGender('PER', 'Peru', 'Latin America & Caribbean', 2023, 95.1, 95.3, 86.4, 85.9, 73.5, 67.8),
  makeGender('EGY', 'Egypt', 'Middle East & North Africa', 2023, 94.2, 94.8, 82.1, 82.9, 39.4, 37.6),
  makeGender('MAR', 'Morocco', 'Middle East & North Africa', 2023, 91.5, 92.6, 68.7, 70.4, 46.2, 41.9),
  makeGender('POL', 'Poland', 'Europe & Central Asia', 2023, 98.4, 98.3, 94.6, 93.8, 81.2, 59.4),
  makeGender('DEU', 'Germany', 'Europe & Central Asia', 2023, 98.9, 98.8, 95.2, 94.9, 75.8, 71.2),
  makeGender('CAN', 'Canada', 'North America', 2023, 99.1, 99.0, 96.4, 95.8, 88.4, 69.2),
  makeGender('USA', 'United States', 'North America', 2023, 98.7, 98.6, 95.1, 94.7, 93.2, 70.6),
];

export const DEMO_LEARNING_2023: LearningAnalysis[] = [
  { iso3: 'NGA', countryName: 'Nigeria', region: 'Sub-Saharan Africa', year: 2023, lays: 5.0, expectedYearsOfSchooling: 10.2, learningQualityRatio: 0.49, primaryNetEnrolmentPercent: 68.0, formalEducationSharePercent: 68.4 },
  { iso3: 'IND', countryName: 'India', region: 'South Asia', year: 2023, lays: 7.1, expectedYearsOfSchooling: 11.1, learningQualityRatio: 0.64, primaryNetEnrolmentPercent: 94.5, formalEducationSharePercent: 93.2 },
  { iso3: 'PAK', countryName: 'Pakistan', region: 'South Asia', year: 2023, lays: 5.1, expectedYearsOfSchooling: 9.4, learningQualityRatio: 0.54, primaryNetEnrolmentPercent: 69.2, formalEducationSharePercent: 72.5 },
  { iso3: 'ETH', countryName: 'Ethiopia', region: 'Sub-Saharan Africa', year: 2023, lays: 4.3, expectedYearsOfSchooling: 7.8, learningQualityRatio: 0.55, primaryNetEnrolmentPercent: 78.9, formalEducationSharePercent: 74.1 },
  { iso3: 'KEN', countryName: 'Kenya', region: 'Sub-Saharan Africa', year: 2023, lays: 8.5, expectedYearsOfSchooling: 11.6, learningQualityRatio: 0.73, primaryNetEnrolmentPercent: 89.1, formalEducationSharePercent: 89.4 },
  { iso3: 'GHA', countryName: 'Ghana', region: 'Sub-Saharan Africa', year: 2023, lays: 6.0, expectedYearsOfSchooling: 12.1, learningQualityRatio: 0.50, primaryNetEnrolmentPercent: 88.2, formalEducationSharePercent: 87.8 },
  { iso3: 'BGD', countryName: 'Bangladesh', region: 'South Asia', year: 2023, lays: 6.5, expectedYearsOfSchooling: 11.0, learningQualityRatio: 0.59, primaryNetEnrolmentPercent: 92.0, formalEducationSharePercent: 89.1 },
  { iso3: 'IDN', countryName: 'Indonesia', region: 'East Asia & Pacific', year: 2023, lays: 7.8, expectedYearsOfSchooling: 12.4, learningQualityRatio: 0.63, primaryNetEnrolmentPercent: 94.0, formalEducationSharePercent: 92.6 },
  { iso3: 'VNM', countryName: 'Vietnam', region: 'East Asia & Pacific', year: 2023, lays: 10.7, expectedYearsOfSchooling: 12.9, learningQualityRatio: 0.83, primaryNetEnrolmentPercent: 97.5, formalEducationSharePercent: 95.8 },
  { iso3: 'BRA', countryName: 'Brazil', region: 'Latin America & Caribbean', year: 2023, lays: 7.9, expectedYearsOfSchooling: 11.9, learningQualityRatio: 0.66, primaryNetEnrolmentPercent: 95.7, formalEducationSharePercent: 94.1 },
  { iso3: 'COL', countryName: 'Colombia', region: 'Latin America & Caribbean', year: 2023, lays: 8.6, expectedYearsOfSchooling: 12.9, learningQualityRatio: 0.67, primaryNetEnrolmentPercent: 93.6, formalEducationSharePercent: 91.9 },
  { iso3: 'PER', countryName: 'Peru', region: 'Latin America & Caribbean', year: 2023, lays: 8.8, expectedYearsOfSchooling: 13.0, learningQualityRatio: 0.68, primaryNetEnrolmentPercent: 95.2, formalEducationSharePercent: 93.4 },
  { iso3: 'EGY', countryName: 'Egypt', region: 'Middle East & North Africa', year: 2023, lays: 6.5, expectedYearsOfSchooling: 11.5, learningQualityRatio: 0.57, primaryNetEnrolmentPercent: 94.5, formalEducationSharePercent: 93.0 },
  { iso3: 'MAR', countryName: 'Morocco', region: 'Middle East & North Africa', year: 2023, lays: 6.3, expectedYearsOfSchooling: 10.4, learningQualityRatio: 0.61, primaryNetEnrolmentPercent: 92.1, formalEducationSharePercent: 89.7 },
  { iso3: 'POL', countryName: 'Poland', region: 'Europe & Central Asia', year: 2023, lays: 11.4, expectedYearsOfSchooling: 13.4, learningQualityRatio: 0.85, primaryNetEnrolmentPercent: 98.4, formalEducationSharePercent: 98.2 },
  { iso3: 'DEU', countryName: 'Germany', region: 'Europe & Central Asia', year: 2023, lays: 11.0, expectedYearsOfSchooling: 13.3, learningQualityRatio: 0.83, primaryNetEnrolmentPercent: 98.9, formalEducationSharePercent: 98.6 },
  { iso3: 'CAN', countryName: 'Canada', region: 'North America', year: 2023, lays: 11.7, expectedYearsOfSchooling: 13.7, learningQualityRatio: 0.85, primaryNetEnrolmentPercent: 99.1, formalEducationSharePercent: 98.9 },
  { iso3: 'USA', countryName: 'United States', region: 'North America', year: 2023, lays: 10.6, expectedYearsOfSchooling: 12.9, learningQualityRatio: 0.82, primaryNetEnrolmentPercent: 98.7, formalEducationSharePercent: 98.5 },
];

export const DEMO_PRIORITIES: EducationPriority[] = [
  {
    id: 'pri-nga-access',
    iso3: 'NGA',
    countryName: 'Nigeria',
    region: 'Sub-Saharan Africa',
    priorityLevel: 'Critical',
    challengeTitle: 'High Out-of-School Population & Gender Access Gap',
    category: 'Education access',
    supportingMetrics: [
      { label: 'Out-of-School Count', value: '10.23M' },
      { label: 'Female Primary NER', value: '64.2%' },
      { label: 'Primary GPI', value: '0.89' },
    ],
    evidenceNote: 'Reported headcount exceeds 10M with a -7.6 pp female primary net enrolment gap relative to male peers.',
  },
  {
    id: 'pri-pak-gender',
    iso3: 'PAK',
    countryName: 'Pakistan',
    region: 'South Asia',
    priorityLevel: 'Critical',
    challengeTitle: 'Severe Female Enrolment Disparity & Low LAYS',
    category: 'Gender equality',
    supportingMetrics: [
      { label: 'Out-of-School Count', value: '8.01M' },
      { label: 'Primary Gender Gap', value: '-11.5 pp' },
      { label: 'LAYS', value: '5.1 yrs' },
    ],
    evidenceNote: 'Female primary NER (63.4%) trails male primary NER (74.9%); LAYS stands at 5.1 years against 9.4 expected years.',
  },
  {
    id: 'pri-eth-learning',
    iso3: 'ETH',
    countryName: 'Ethiopia',
    region: 'Sub-Saharan Africa',
    priorityLevel: 'Critical',
    challengeTitle: 'Low Learning-Adjusted Years of Schooling',
    category: 'Learning quality',
    supportingMetrics: [
      { label: 'LAYS', value: '4.3 yrs' },
      { label: 'Secondary Female NER', value: '34.2%' },
      { label: 'Out-of-School Count', value: '4.15M' },
    ],
    evidenceNote: 'LAYS of 4.3 years indicates substantial learning poverty even among enrolled cohorts.',
  },
  {
    id: 'pri-gha-quality',
    iso3: 'GHA',
    countryName: 'Ghana',
    region: 'Sub-Saharan Africa',
    priorityLevel: 'High',
    challengeTitle: 'Enrolment-to-Learning Conversion Gap',
    category: 'Learning quality',
    supportingMetrics: [
      { label: 'Primary NER', value: '88.2%' },
      { label: 'Expected Years', value: '12.1 yrs' },
      { label: 'LAYS', value: '6.0 yrs' },
    ],
    evidenceNote: 'Despite 88.2% primary NER and 12.1 expected years, LAYS is 6.0 years—a 6.1-year quality gap.',
  },
  {
    id: 'pri-bgd-male-sec',
    iso3: 'BGD',
    countryName: 'Bangladesh',
    region: 'South Asia',
    priorityLevel: 'Moderate',
    challengeTitle: 'Secondary Male Enrolment Lag',
    category: 'Gender equality',
    supportingMetrics: [
      { label: 'Male Secondary NER', value: '63.4%' },
      { label: 'Female Secondary NER', value: '69.5%' },
      { label: 'Secondary GPI', value: '1.10' },
    ],
    evidenceNote: 'Secondary GPI of 1.10 reflects lower male secondary participation compared to female peers.',
  },
];

export const DEMO_RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'rec-1',
    iso3: 'NGA',
    countryName: 'Nigeria',
    category: 'Education access',
    priority: 'Critical',
    title: 'Targeted Community Bridge Programs & Fee-Free Primary Expansion',
    suggestedIntervention: 'Deploy community-based accelerated learning centers in high-headcount districts and eliminate indirect household schooling fees.',
    supportingStatistics: [
      { label: 'Out-of-School Count', value: '10,230,000' },
      { label: 'Formal Education Share', value: '68.4%' },
    ],
    evidenceBasis: 'High absolute out-of-school headcounts paired with low formal education share in the 2023 reported dataset.',
    sdgAlignment: 'SDG 4.1 & SDG 12.8',
  },
  {
    id: 'rec-2',
    iso3: 'PAK',
    countryName: 'Pakistan',
    category: 'Gender equality',
    priority: 'Critical',
    title: 'Gender-Responsive School Infrastructure & Female Teacher Recruitment',
    suggestedIntervention: 'Prioritize safe sanitation facilities, girls-accessible transport stipends, and local female educator pipelines in lagging districts.',
    supportingStatistics: [
      { label: 'Primary Gender Gap', value: '-11.5 pp' },
      { label: 'Primary GPI', value: '0.85' },
    ],
    evidenceBasis: 'Primary and secondary NER gaps show persistent female under-enrolment across reported years.',
    sdgAlignment: 'SDG 4.5 & SDG 5',
  },
  {
    id: 'rec-3',
    iso3: 'GHA',
    countryName: 'Ghana',
    category: 'Learning quality',
    priority: 'High',
    title: 'Structured Pedagogy & Foundational Literacy/Numeracy Coaching',
    suggestedIntervention: 'Reallocate instructional hours toward evidence-based foundational literacy/numeracy with formative classroom assessments.',
    supportingStatistics: [
      { label: 'LAYS', value: '6.0 yrs' },
      { label: 'Expected Years', value: '12.1 yrs' },
    ],
    evidenceBasis: 'Large divergence between expected years of schooling (12.1) and learning-adjusted years (6.0).',
    sdgAlignment: 'SDG 4.1.1',
  },
  {
    id: 'rec-4',
    iso3: 'KEN',
    countryName: 'Kenya',
    category: 'Resource efficiency',
    priority: 'High',
    title: 'Regional Textbook Pooling & Circular Redistribution Network',
    suggestedIntervention: 'Establish district-level textbook clearinghouses to transfer surplus reusable textbooks from over-supplied urban schools to under-supplied rural schools.',
    supportingStatistics: [
      { label: 'Simulated Surplus Pool', value: '1,450 units' },
      { label: 'Simulated Unmet Need', value: '1,120 units' },
    ],
    evidenceBasis: 'Based on simulated school inventory audit demonstrating 78%+ match potential without new procurement.',
    sdgAlignment: 'SDG 12.2 & SDG 12.5',
  },
  {
    id: 'rec-5',
    iso3: 'IND',
    countryName: 'India',
    category: 'Education retention',
    priority: 'Moderate',
    title: 'Integrate Secondary Transition & Completion Tracking',
    suggestedIntervention: 'Onboard state-level primary-to-secondary transition and dropout datasets to enable early-warning retention analytics.',
    supportingStatistics: [
      { label: 'Primary NER (Avg)', value: '94.5%' },
      { label: 'Secondary NER (Avg)', value: '74.7%' },
    ],
    evidenceBasis: 'Observed 19.8 pp drop between primary and secondary NER indicates transition friction requiring dedicated retention data.',
    sdgAlignment: 'SDG 4.1',
  },
  {
    id: 'rec-6',
    iso3: 'BRA',
    countryName: 'Brazil',
    category: 'Sustainability education',
    priority: 'Moderate',
    title: 'Standardize SDG 12.8.1 Curriculum & Teacher Training Reporting',
    suggestedIntervention: 'Collect sub-national indicators on sustainability curriculum integration and pre-service teacher training.',
    supportingStatistics: [
      { label: 'SDG 12.8.1 Coverage', value: 'Awaiting Dataset' },
      { label: 'Formal Education Share', value: '94.1%' },
    ],
    evidenceBasis: 'High formal enrolment provides a strong delivery channel once SDG 12.8.1 baseline telemetry is integrated.',
    sdgAlignment: 'SDG 12.8.1',
  },
];

export const DEMO_VULNERABILITY_RANKINGS: VulnerabilityAssessment[] = [
  { iso3: 'NGA', countryName: 'Nigeria', region: 'Sub-Saharan Africa', year: 2023, compositeScore: 84.2, riskTier: 'Critical', accessRiskComponent: 91.0, genderRiskComponent: 79.5, learningRiskComponent: 82.0, dataCompletenessPercent: 85 },
  { iso3: 'PAK', countryName: 'Pakistan', region: 'South Asia', year: 2023, compositeScore: 81.6, riskTier: 'Critical', accessRiskComponent: 84.0, genderRiskComponent: 86.5, learningRiskComponent: 74.2, dataCompletenessPercent: 95 },
  { iso3: 'ETH', countryName: 'Ethiopia', region: 'Sub-Saharan Africa', year: 2023, compositeScore: 78.4, riskTier: 'Critical', accessRiskComponent: 76.0, genderRiskComponent: 72.0, learningRiskComponent: 87.2, dataCompletenessPercent: 80 },
  { iso3: 'GHA', countryName: 'Ghana', region: 'Sub-Saharan Africa', year: 2023, compositeScore: 54.8, riskTier: 'High', accessRiskComponent: 42.0, genderRiskComponent: 38.5, learningRiskComponent: 84.0, dataCompletenessPercent: 95 },
  { iso3: 'MAR', countryName: 'Morocco', region: 'Middle East & North Africa', year: 2023, compositeScore: 49.2, riskTier: 'Moderate', accessRiskComponent: 41.0, genderRiskComponent: 45.0, learningRiskComponent: 61.5, dataCompletenessPercent: 95 },
  { iso3: 'BGD', countryName: 'Bangladesh', region: 'South Asia', year: 2023, compositeScore: 47.5, riskTier: 'Moderate', accessRiskComponent: 44.0, genderRiskComponent: 41.2, learningRiskComponent: 57.3, dataCompletenessPercent: 95 },
  { iso3: 'IND', countryName: 'India', region: 'South Asia', year: 2023, compositeScore: 41.3, riskTier: 'Moderate', accessRiskComponent: 36.5, genderRiskComponent: 31.0, learningRiskComponent: 56.4, dataCompletenessPercent: 100 },
  { iso3: 'KEN', countryName: 'Kenya', region: 'Sub-Saharan Africa', year: 2023, compositeScore: 36.9, riskTier: 'Moderate', accessRiskComponent: 38.0, genderRiskComponent: 30.2, learningRiskComponent: 42.5, dataCompletenessPercent: 95 },
  { iso3: 'TCD', countryName: 'Chad', region: 'Sub-Saharan Africa', year: 2023, compositeScore: null, riskTier: 'Insufficient Data', accessRiskComponent: null, genderRiskComponent: null, learningRiskComponent: null, dataCompletenessPercent: 25 },
  { iso3: 'VNM', countryName: 'Vietnam', region: 'East Asia & Pacific', year: 2023, compositeScore: 18.4, riskTier: 'Low', accessRiskComponent: 14.0, genderRiskComponent: 16.5, learningRiskComponent: 24.7, dataCompletenessPercent: 100 },
];

export const SIMULATED_RESOURCE_INVENTORIES: ResourceInventory[] = [
  { id: 'sch-1', schoolName: 'Nairobi Central Primary', district: 'Nairobi Metro', iso3: 'KEN', countryName: 'Kenya', materialType: 'Primary Textbooks', gradeLevel: 'Grades 4–6', availableReusableUnits: 500, requiredUnits: 0, netBalance: 500, conditionRating: 'Excellent', lastAudited: '2026-10-14' },
  { id: 'sch-2', schoolName: 'Turkana North Community School', district: 'Turkana', iso3: 'KEN', countryName: 'Kenya', materialType: 'Primary Textbooks', gradeLevel: 'Grades 4–6', availableReusableUnits: 40, requiredUnits: 340, netBalance: -300, conditionRating: 'Good', lastAudited: '2026-10-18' },
  { id: 'sch-3', schoolName: 'Nakuru Valley Academy', district: 'Nakuru', iso3: 'KEN', countryName: 'Kenya', materialType: 'Primary Textbooks', gradeLevel: 'Grades 4–6', availableReusableUnits: 420, requiredUnits: 100, netBalance: 320, conditionRating: 'Good', lastAudited: '2026-10-12' },
  { id: 'sch-4', schoolName: 'Garissa River Primary', district: 'Garissa', iso3: 'KEN', countryName: 'Kenya', materialType: 'Primary Textbooks', gradeLevel: 'Grades 4–6', availableReusableUnits: 25, requiredUnits: 285, netBalance: -260, conditionRating: 'Fair', lastAudited: '2026-10-21' },
  { id: 'sch-5', schoolName: 'Accra Ridge High School', district: 'Greater Accra', iso3: 'GHA', countryName: 'Ghana', materialType: 'Secondary STEM Kits', gradeLevel: 'Grades 7–9', availableReusableUnits: 180, requiredUnits: 60, netBalance: 120, conditionRating: 'Excellent', lastAudited: '2026-10-09' },
  { id: 'sch-6', schoolName: 'Tamale Northern Secondary', district: 'Northern Region', iso3: 'GHA', countryName: 'Ghana', materialType: 'Secondary STEM Kits', gradeLevel: 'Grades 7–9', availableReusableUnits: 15, requiredUnits: 115, netBalance: -100, conditionRating: 'Good', lastAudited: '2026-10-19' },
  { id: 'sch-7', schoolName: 'Pune Model Public School', district: 'Pune', iso3: 'IND', countryName: 'India', materialType: 'Sustainability Workbooks', gradeLevel: 'Grades 6–8', availableReusableUnits: 680, requiredUnits: 200, netBalance: 480, conditionRating: 'Excellent', lastAudited: '2026-10-15' },
  { id: 'sch-8', schoolName: 'Gadchiroli Rural School', district: 'Gadchiroli', iso3: 'IND', countryName: 'India', materialType: 'Sustainability Workbooks', gradeLevel: 'Grades 6–8', availableReusableUnits: 30, requiredUnits: 410, netBalance: -380, conditionRating: 'Fair', lastAudited: '2026-10-20' },
];

export const SIMULATED_REDISTRIBUTION_OPPORTUNITIES: RedistributionOpportunity[] = [
  {
    id: 'opp-1',
    sourceSchoolId: 'sch-1',
    sourceSchoolName: 'Nairobi Central Primary (Surplus: 500)',
    targetSchoolId: 'sch-2',
    targetSchoolName: 'Turkana North Community School (Shortage: 300)',
    materialType: 'Primary Textbooks',
    recommendedTransferUnits: 300,
    estimatedCostSavingsUsd: 2_400,
    estimatedPaperWasteSavedKg: 135,
    distanceKm: 410,
  },
  {
    id: 'opp-2',
    sourceSchoolId: 'sch-3',
    sourceSchoolName: 'Nakuru Valley Academy (Surplus: 320)',
    targetSchoolId: 'sch-4',
    targetSchoolName: 'Garissa River Primary (Shortage: 260)',
    materialType: 'Primary Textbooks',
    recommendedTransferUnits: 260,
    estimatedCostSavingsUsd: 2_080,
    estimatedPaperWasteSavedKg: 117,
    distanceKm: 365,
  },
  {
    id: 'opp-3',
    sourceSchoolId: 'sch-5',
    sourceSchoolName: 'Accra Ridge High School (Surplus: 120)',
    targetSchoolId: 'sch-6',
    targetSchoolName: 'Tamale Northern Secondary (Shortage: 100)',
    materialType: 'Secondary STEM Kits',
    recommendedTransferUnits: 100,
    estimatedCostSavingsUsd: 3_500,
    estimatedPaperWasteSavedKg: 45,
    distanceKm: 430,
  },
  {
    id: 'opp-4',
    sourceSchoolId: 'sch-7',
    sourceSchoolName: 'Pune Model Public School (Surplus: 480)',
    targetSchoolId: 'sch-8',
    targetSchoolName: 'Gadchiroli Rural School (Shortage: 380)',
    materialType: 'Sustainability Workbooks',
    recommendedTransferUnits: 380,
    estimatedCostSavingsUsd: 1_900,
    estimatedPaperWasteSavedKg: 152,
    distanceKm: 520,
  },
];
