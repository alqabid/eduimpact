from typing import Any, Dict, List, Optional

AGGREGATE_KEYWORDS = (
    "world",
    "income",
    "africa",
    "asia",
    "europe",
    "america",
    "oceania",
    "oecd",
    "unicef",
    "unesco",
    "sdg",
    "region",
    "developing",
    "developed",
    "least developed",
    "small island",
    "landlocked",
    "fragile",
    "arab world",
    "euro area",
    "european union",
    "(who)",
    "(wb)",
)


def classify_entity(name: str, code: Optional[str]) -> str:
    clean_code = (code or "").strip().upper()
    clean_name = name.strip().lower()

    if clean_code.startswith("OWID_"):
        return "aggregate" if "WRL" in clean_code else "region"

    if not clean_code or len(clean_code) != 3 or not clean_code.isalpha():
        if any(k in clean_name for k in ("income", "world", "total", "oecd", "unicef", "unesco")):
            return "aggregate"
        return "region"

    if any(k in clean_name for k in AGGREGATE_KEYWORDS):
        return "aggregate"

    return "country"


def compute_vulnerability_score(
    iso3: str,
    country_name: str,
    year: int,
    formal_education_share: Optional[float],
    primary_gpi: Optional[float],
    lays: Optional[float],
) -> Dict[str, Any]:
    """
    Transparent statistical vulnerability index (0-100):
      - Access deficit (100 - formal_education_share): 40%
      - Gender parity deviation (|1 - primary_gpi| * 250, capped 100): 30%
      - Learning quality deficit ((14 - lays) / 14 * 100): 30%
    """
    available = 0
    access_risk: Optional[float] = None
    gender_risk: Optional[float] = None
    learning_risk: Optional[float] = None

    if formal_education_share is not None:
        access_risk = round(max(0.0, min(100.0, 100.0 - formal_education_share)), 1)
        available += 1
    if primary_gpi is not None:
        gender_risk = round(min(100.0, abs(1.0 - primary_gpi) * 250.0), 1)
        available += 1
    if lays is not None:
        learning_risk = round(max(0.0, min(100.0, ((14.0 - lays) / 14.0) * 100.0)), 1)
        available += 1

    completeness = round((available / 3.0) * 100)
    if available < 2:
        return {
            "iso3": iso3,
            "countryName": country_name,
            "year": year,
            "compositeScore": None,
            "riskTier": "Insufficient Data",
            "accessRiskComponent": access_risk,
            "genderRiskComponent": gender_risk,
            "learningRiskComponent": learning_risk,
            "dataCompletenessPercent": completeness,
        }

    w_sum = 0.0
    w_tot = 0.0
    if access_risk is not None:
        w_sum += access_risk * 0.40
        w_tot += 0.40
    if gender_risk is not None:
        w_sum += gender_risk * 0.30
        w_tot += 0.30
    if learning_risk is not None:
        w_sum += learning_risk * 0.30
        w_tot += 0.30

    composite = round(w_sum / w_tot, 1)
    tier = (
        "Critical" if composite >= 70
        else "High" if composite >= 50
        else "Moderate" if composite >= 30
        else "Low"
    )
    return {
        "iso3": iso3,
        "countryName": country_name,
        "year": year,
        "compositeScore": composite,
        "riskTier": tier,
        "accessRiskComponent": access_risk,
        "genderRiskComponent": gender_risk,
        "learningRiskComponent": learning_risk,
        "dataCompletenessPercent": completeness,
    }
