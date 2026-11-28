from collections import defaultdict
from typing import Any, Dict, List, Optional

from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import AccessModuleResponse, OutOfSchoolRecord
from app.utils.entities import get_country_geo_metadata

ACCESS_CODES = [
    "oosc_male_count",
    "oosc_female_count",
    "oosc_total_count",
    "formal_education_share",
    "school_age_population",
]


def compute_total_oosc(male: Optional[float], female: Optional[float], reported_total: Optional[float]) -> Optional[float]:
    """
    Compute total out-of-school population without coercing missing values to zero.
    If reported_total exists, prefer it; otherwise sum only when both male and female are non-null.
    """
    if reported_total is not None:
        return round(float(reported_total), 2)
    if male is not None and female is not None:
        return round(float(male) + float(female), 2)
    return None


def compute_oosc_rate(total_count: Optional[float], denominator: Optional[float]) -> Optional[float]:
    """Only compute out-of-school rate (%) when a valid denominator > 0 is present."""
    if total_count is None or denominator is None or denominator <= 0:
        return None
    return round((float(total_count) / float(denominator)) * 100.0, 2)


class AccessAnalyticsService:
    def __init__(self, repo: EducationRepository):
        self.repo = repo

    def get_access_analysis(
        self,
        country_code: Optional[str] = None,
        year: Optional[int] = None,
    ) -> AccessModuleResponse:
        target_year = year or self.repo.get_latest_observation_year(["oosc_male_count", "oosc_female_count", "formal_education_share"]) or 2020

        rows = self.repo.get_observations(
            indicator_codes=ACCESS_CODES,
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

        records: List[OutOfSchoolRecord] = []
        for entry in by_entity.values():
            vals = entry["values"]
            male = vals.get("oosc_male_count")
            female = vals.get("oosc_female_count")
            total = compute_total_oosc(male, female, vals.get("oosc_total_count"))
            denom = vals.get("school_age_population")
            rate = compute_oosc_rate(total, denom)
            records.append(
                OutOfSchoolRecord(
                    iso3=entry["iso3"],
                    countryName=entry["countryName"],
                    region=entry["region"],
                    year=entry["year"],
                    maleCount=male,
                    femaleCount=female,
                    totalCount=total,
                    schoolAgePopulationDenominator=denom,
                    outOfSchoolRatePercent=rate,
                    formalEducationSharePercent=vals.get("formal_education_share"),
                )
            )

        # Historical trend across available years
        all_rows = self.repo.get_observations(
            indicator_codes=["oosc_male_count", "oosc_female_count", "oosc_total_count"],
            country_code=country_code,
            year=None,
            entity_type="country",
        )
        year_buckets: Dict[int, Dict[str, float]] = defaultdict(
            lambda: {"maleCount": 0.0, "femaleCount": 0.0, "has_male": 0, "has_female": 0}
        )
        for obs, _, ind in all_rows:
            if obs.value is None:
                continue
            if ind.indicator_code == "oosc_male_count":
                year_buckets[obs.year]["maleCount"] += obs.value
                year_buckets[obs.year]["has_male"] += 1
            elif ind.indicator_code == "oosc_female_count":
                year_buckets[obs.year]["femaleCount"] += obs.value
                year_buckets[obs.year]["has_female"] += 1

        trends = []
        for y in sorted(year_buckets.keys())[-10:]:
            b = year_buckets[y]
            m = round(b["maleCount"], 0) if b["has_male"] > 0 else None
            f = round(b["femaleCount"], 0) if b["has_female"] > 0 else None
            t = round(m + f, 0) if (m is not None and f is not None) else None
            trends.append({"year": y, "maleCount": m, "femaleCount": f, "totalCount": t})

        return AccessModuleResponse(records=records, trends=trends)
