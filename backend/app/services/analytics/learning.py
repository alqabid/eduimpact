from collections import defaultdict
from typing import Any, Dict, List, Optional

from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import LearningModuleResponse, LearningRecord
from app.utils.entities import get_country_geo_metadata

LEARNING_CODES = [
    "lays",
    "expected_years_schooling",
    "ner_primary_female",
    "ner_primary_male",
    "formal_education_share",
]


class LearningAnalyticsService:
    def __init__(self, repo: EducationRepository):
        self.repo = repo

    def get_learning_analysis(
        self,
        country_code: Optional[str] = None,
        year: Optional[int] = None,
    ) -> LearningModuleResponse:
        target_year = year or self.repo.get_latest_observation_year(["lays"]) or 2020

        rows = self.repo.get_observations(
            indicator_codes=LEARNING_CODES,
            country_code=country_code,
            year=target_year,
            entity_type="country",
        )

        by_entity: Dict[int, Dict[str, Any]] = {}
        for obs, entity, ind in rows:
            bucket = by_entity.setdefault(
                entity.id,
                {
                    "iso3": entity.code or "",
                    "countryName": entity.name,
                    "region": entity.region or get_country_geo_metadata(entity.code)[1],
                    "year": target_year,
                    "values": {},
                },
            )
            bucket["values"][ind.indicator_code] = obs.value

        records: List[LearningRecord] = []
        region_sums: Dict[str, List[float]] = defaultdict(list)

        for entry in by_entity.values():
            v = entry["values"]
            lays = v.get("lays")
            exp_yrs = v.get("expected_years_schooling")
            fp = v.get("ner_primary_female")
            mp = v.get("ner_primary_male")
            ner_avg = round((fp + mp) / 2.0, 1) if (fp is not None and mp is not None) else None
            quality_ratio = (
                round(lays / exp_yrs, 2)
                if (lays is not None and exp_yrs is not None and exp_yrs > 0)
                else None
            )

            if lays is not None:
                region_sums[entry["region"]].append(lays)

            records.append(
                LearningRecord(
                    iso3=entry["iso3"],
                    countryName=entry["countryName"],
                    region=entry["region"],
                    year=entry["year"],
                    lays=round(lays, 2) if lays is not None else None,
                    expectedYearsOfSchooling=round(exp_yrs, 2) if exp_yrs is not None else None,
                    learningQualityRatio=quality_ratio,
                    primaryNetEnrolmentPercent=ner_avg,
                    formalEducationSharePercent=v.get("formal_education_share"),
                )
            )

        regional_averages = [
            {
                "region": reg,
                "averageLays": round(sum(vals) / len(vals), 2),
                "countryCount": len(vals),
            }
            for reg, vals in region_sums.items()
            if vals
        ]
        regional_averages.sort(key=lambda x: x["averageLays"], reverse=True)

        # Historical trend
        all_rows = self.repo.get_observations(
            indicator_codes=["lays", "expected_years_schooling"],
            country_code=country_code,
            year=None,
            entity_type="country",
        )
        yr_acc: Dict[int, Dict[str, List[float]]] = defaultdict(lambda: defaultdict(list))
        for obs, _, ind in all_rows:
            if obs.value is not None:
                yr_acc[obs.year][ind.indicator_code].append(obs.value)

        trends = []
        for y in sorted(yr_acc.keys())[-10:]:
            b = yr_acc[y]
            lays_avg = round(sum(b["lays"]) / len(b["lays"]), 2) if b["lays"] else None
            exp_avg = (
                round(sum(b["expected_years_schooling"]) / len(b["expected_years_schooling"]), 2)
                if b["expected_years_schooling"]
                else None
            )
            trends.append({"year": y, "lays": lays_avg, "expectedYears": exp_avg})

        return LearningModuleResponse(
            records=records,
            regionalAverages=regional_averages,
            trends=trends,
        )
