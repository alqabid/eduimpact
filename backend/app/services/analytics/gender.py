from collections import defaultdict
from typing import Any, Dict, List, Optional

from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import GenderModuleResponse, GenderRecord
from app.utils.entities import get_country_geo_metadata

GENDER_CODES = [
    "ner_primary_female",
    "ner_primary_male",
    "ner_secondary_female",
    "ner_secondary_male",
    "ger_tertiary_female",
    "ger_tertiary_male",
]


def compute_gender_gap(female: Optional[float], male: Optional[float]) -> Optional[float]:
    """Gender Gap = Female Enrolment Rate - Male Enrolment Rate (percentage points)."""
    if female is None or male is None:
        return None
    return round(float(female) - float(male), 2)


def compute_gpi(female: Optional[float], male: Optional[float]) -> Optional[float]:
    """Gender Parity Index = Female / Male. Returns None when male is missing or zero."""
    if female is None or male is None or male == 0:
        return None
    return round(float(female) / float(male), 3)


def interpret_gpi(gpi: Optional[float]) -> str:
    if gpi is None:
        return "Unavailable"
    if gpi < 0.97:
        return "Lower female participation relative to male peers"
    if gpi > 1.03:
        return "Lower male participation relative to female peers"
    return "Within gender parity band (0.97–1.03)"


class GenderAnalyticsService:
    def __init__(self, repo: EducationRepository):
        self.repo = repo

    def get_gender_analysis(
        self,
        country_code: Optional[str] = None,
        year: Optional[int] = None,
    ) -> GenderModuleResponse:
        target_year = year or self.repo.get_latest_observation_year(GENDER_CODES) or 2020

        rows = self.repo.get_observations(
            indicator_codes=GENDER_CODES,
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

        records: List[GenderRecord] = []
        for entry in by_entity.values():
            v = entry["values"]
            fp = v.get("ner_primary_female")
            mp = v.get("ner_primary_male")
            fs = v.get("ner_secondary_female")
            ms = v.get("ner_secondary_male")
            ft = v.get("ger_tertiary_female")
            mt = v.get("ger_tertiary_male")
            records.append(
                GenderRecord(
                    iso3=entry["iso3"],
                    countryName=entry["countryName"],
                    region=entry["region"],
                    year=entry["year"],
                    femalePrimaryNer=fp,
                    malePrimaryNer=mp,
                    femaleSecondaryNer=fs,
                    maleSecondaryNer=ms,
                    femaleTertiaryGer=ft,
                    maleTertiaryGer=mt,
                    primaryGenderGap=compute_gender_gap(fp, mp),
                    secondaryGenderGap=compute_gender_gap(fs, ms),
                    tertiaryGenderGap=compute_gender_gap(ft, mt),
                    primaryGpi=compute_gpi(fp, mp),
                    secondaryGpi=compute_gpi(fs, ms),
                    tertiaryGpi=compute_gpi(ft, mt),
                )
            )

        # Historical trends
        all_rows = self.repo.get_observations(
            indicator_codes=["ner_primary_female", "ner_primary_male", "ner_secondary_female", "ner_secondary_male"],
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
            fp_avg = round(sum(b["ner_primary_female"]) / len(b["ner_primary_female"]), 1) if b["ner_primary_female"] else None
            mp_avg = round(sum(b["ner_primary_male"]) / len(b["ner_primary_male"]), 1) if b["ner_primary_male"] else None
            fs_avg = round(sum(b["ner_secondary_female"]) / len(b["ner_secondary_female"]), 1) if b["ner_secondary_female"] else None
            ms_avg = round(sum(b["ner_secondary_male"]) / len(b["ner_secondary_male"]), 1) if b["ner_secondary_male"] else None
            trends.append(
                {
                    "year": y,
                    "femalePrimaryNer": fp_avg,
                    "malePrimaryNer": mp_avg,
                    "femaleSecondaryNer": fs_avg,
                    "maleSecondaryNer": ms_avg,
                    "primaryGpi": compute_gpi(fp_avg, mp_avg),
                }
            )

        return GenderModuleResponse(records=records, trends=trends)
