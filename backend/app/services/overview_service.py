from collections import defaultdict
from typing import Dict, List, Optional

from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import (
    MapCountryDatum,
    OverviewResponse,
    OverviewSummaryStats,
)
from app.services.analytics.access import AccessAnalyticsService
from app.services.analytics.gender import GenderAnalyticsService
from app.services.analytics.learning import LearningAnalyticsService
from app.services.recommendation_engine import RecommendationEngineService
from app.utils.entities import get_country_geo_metadata


class OverviewService:
    def __init__(self, repo: EducationRepository):
        self.repo = repo

    def get_overview(
        self,
        country_code: Optional[str] = None,
        year: Optional[int] = None,
    ) -> OverviewResponse:
        ref_year = year or self.repo.get_latest_observation_year(["oosc_male_count", "lays", "ner_primary_female", "formal_education_share"]) or 2020

        access = AccessAnalyticsService(self.repo).get_access_analysis(country_code=country_code, year=ref_year)
        gender = GenderAnalyticsService(self.repo).get_gender_analysis(country_code=country_code, year=ref_year)
        learning = LearningAnalyticsService(self.repo).get_learning_analysis(country_code=country_code, year=ref_year)
        recs = RecommendationEngineService(self.repo).generate(country_code=country_code)

        # Summary KPIs
        valid_oos = [r.totalCount for r in access.records if r.totalCount is not None]
        total_oos = round(sum(valid_oos), 0) if valid_oos else None

        valid_lays = [r.lays for r in learning.records if r.lays is not None]
        avg_lays = round(sum(valid_lays) / len(valid_lays), 2) if valid_lays else None

        valid_gpi = [r.primaryGpi for r in gender.records if r.primaryGpi is not None]
        avg_gpi = round(sum(valid_gpi) / len(valid_gpi), 3) if valid_gpi else None

        valid_formal = [r.formalEducationSharePercent for r in access.records if r.formalEducationSharePercent is not None]
        avg_formal = round(sum(valid_formal) / len(valid_formal), 1) if valid_formal else None

        entities = self.repo.list_entities(entity_type="country")
        access_by_iso = {r.iso3: r for r in access.records}
        gender_by_iso = {r.iso3: r for r in gender.records}
        learning_by_iso = {r.iso3: r for r in learning.records}

        map_data: List[MapCountryDatum] = []
        for ent in entities:
            iso3 = ent.code or ""
            iso_num, default_reg = get_country_geo_metadata(iso3)
            a = access_by_iso.get(iso3)
            g = gender_by_iso.get(iso3)
            l = learning_by_iso.get(iso3)
            map_data.append(
                MapCountryDatum(
                    iso3=iso3,
                    isoNumeric=ent.iso_numeric or iso_num,
                    countryName=ent.name,
                    region=ent.region or default_reg,
                    year=ref_year,
                    out_of_school_total=a.totalCount if a else None,
                    lays=l.lays if l else None,
                    female_primary_ner=g.femalePrimaryNer if g else None,
                    male_primary_ner=g.malePrimaryNer if g else None,
                    gender_parity_primary=g.primaryGpi if g else None,
                    formal_education_share=a.formalEducationSharePercent if a else None,
                )
            )

        reg_totals: Dict[str, float] = defaultdict(float)
        for r in access.records:
            if r.totalCount is not None:
                reg_totals[r.region] += r.totalCount
        regional_oos = sorted(
            [{"region": reg, "totalCount": round(cnt, 0)} for reg, cnt in reg_totals.items()],
            key=lambda x: x["totalCount"],
            reverse=True,
        )

        lays_comparison = [
            {"countryName": r.countryName, "iso3": r.iso3, "lays": r.lays}
            for r in sorted(
                [x for x in learning.records if x.lays is not None],
                key=lambda x: x.lays or 0.0,
                reverse=True,
            )[:10]
        ]

        fp_vals = [r.femalePrimaryNer for r in gender.records if r.femalePrimaryNer is not None]
        mp_vals = [r.malePrimaryNer for r in gender.records if r.malePrimaryNer is not None]
        fs_vals = [r.femaleSecondaryNer for r in gender.records if r.femaleSecondaryNer is not None]
        ms_vals = [r.maleSecondaryNer for r in gender.records if r.maleSecondaryNer is not None]

        gender_overview = [
            {
                "level": "Primary (NER %)",
                "female": round(sum(fp_vals) / len(fp_vals), 1) if fp_vals else 0.0,
                "male": round(sum(mp_vals) / len(mp_vals), 1) if mp_vals else 0.0,
                "measurementNote": "Net Enrolment Rate (%)",
            },
            {
                "level": "Secondary (NER %)",
                "female": round(sum(fs_vals) / len(fs_vals), 1) if fs_vals else 0.0,
                "male": round(sum(ms_vals) / len(ms_vals), 1) if ms_vals else 0.0,
                "measurementNote": "Net Enrolment Rate (%)",
            },
        ]

        # Formal education trend
        formal_rows = self.repo.get_observations(
            indicator_codes=["formal_education_share"],
            country_code=country_code,
            year=None,
            entity_type="country",
        )
        formal_by_yr: Dict[int, List[float]] = defaultdict(list)
        for obs, _, _ in formal_rows:
            if obs.value is not None:
                formal_by_yr[obs.year].append(obs.value)
        formal_trends = [
            {
                "year": y,
                "formalSharePercent": round(sum(vals) / len(vals), 1),
            }
            for y, vals in sorted(formal_by_yr.items())[-10:]
            if vals
        ]

        analysed_codes = {
            r.iso3 for r in access.records if r.totalCount is not None or r.formalEducationSharePercent is not None
        } | {r.iso3 for r in learning.records if r.lays is not None}

        return OverviewResponse(
            summary=OverviewSummaryStats(
                countriesAnalysed=len(analysed_codes),
                totalOutOfSchoolPopulation=total_oos,
                averageLays=avg_lays,
                averagePrimaryGpi=avg_gpi,
                averageFormalEducationShare=avg_formal,
                referenceYear=ref_year,
            ),
            mapData=map_data,
            regionalOutOfSchool=regional_oos,
            laysComparison=lays_comparison,
            genderOverview=gender_overview,
            formalEducationTrends=formal_trends,
            priorityHighlights=recs.priorities[:4],
        )
