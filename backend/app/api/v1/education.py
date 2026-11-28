from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import (
    AccessModuleResponse,
    ApiMeta,
    ApiResponse,
    GenderModuleResponse,
    LearningModuleResponse,
    RetentionModuleResponse,
)
from app.services.analytics.access import AccessAnalyticsService
from app.services.analytics.gender import GenderAnalyticsService
from app.services.analytics.learning import LearningAnalyticsService
from app.services.analytics.trends import calculate_historical_changes

router = APIRouter(prefix="/education", tags=["Education Analytics"])


@router.get("/access", response_model=ApiResponse[AccessModuleResponse])
def get_education_access(
    country: Optional[str] = Query(default=None),
    year: Optional[int] = Query(default=None, ge=1800, le=2100),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    res = AccessAnalyticsService(repo).get_access_analysis(country_code=country, year=year)
    return ApiResponse(
        data=res,
        meta=ApiMeta(
            dataSourceType="REPORTED",
            disclaimer="Out-of-school values are population counts; rates are only computed when a school-age denominator exists.",
        ),
    )


@router.get("/access/trends", response_model=ApiResponse[list])
def get_access_trends(
    country: str = Query(..., description="ISO3 country code"),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    res = AccessAnalyticsService(repo).get_access_analysis(country_code=country)
    series = [(pt["year"], pt["totalCount"]) for pt in res.trends]
    return ApiResponse(
        data=calculate_historical_changes(series),
        meta=ApiMeta(dataSourceType="REPORTED"),
    )


@router.get("/access/compare", response_model=ApiResponse[list])
def compare_access(
    countries: str = Query(..., description="Comma-separated ISO3 codes, e.g. KEN,GHA,NGA"),
    year: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    codes = {c.strip().upper() for c in countries.split(",") if c.strip()}
    res = AccessAnalyticsService(repo).get_access_analysis(year=year)
    filtered = [r for r in res.records if r.iso3 in codes]
    return ApiResponse(data=filtered, meta=ApiMeta(dataSourceType="REPORTED"))


@router.get("/gender", response_model=ApiResponse[GenderModuleResponse])
def get_education_gender(
    country: Optional[str] = Query(default=None),
    year: Optional[int] = Query(default=None, ge=1800, le=2100),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    res = GenderAnalyticsService(repo).get_gender_analysis(country_code=country, year=year)
    return ApiResponse(
        data=res,
        meta=ApiMeta(
            dataSourceType="REPORTED",
            disclaimer="Primary and Secondary metrics use Net Enrolment Rates (NER); Tertiary uses Gross Enrolment Ratio (GER) and is never mixed with NER.",
        ),
    )


@router.get("/gender/trends", response_model=ApiResponse[list])
def get_gender_trends(
    country: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    res = GenderAnalyticsService(repo).get_gender_analysis(country_code=country)
    return ApiResponse(data=res.trends, meta=ApiMeta(dataSourceType="REPORTED"))


@router.get("/learning", response_model=ApiResponse[LearningModuleResponse])
def get_education_learning(
    country: Optional[str] = Query(default=None),
    year: Optional[int] = Query(default=None, ge=1800, le=2100),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    res = LearningAnalyticsService(repo).get_learning_analysis(country_code=country, year=year)
    return ApiResponse(data=res, meta=ApiMeta(dataSourceType="REPORTED"))


@router.get("/learning/trends", response_model=ApiResponse[list])
def get_learning_trends(
    country: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    res = LearningAnalyticsService(repo).get_learning_analysis(country_code=country)
    return ApiResponse(data=res.trends, meta=ApiMeta(dataSourceType="REPORTED"))


@router.get("/learning/compare", response_model=ApiResponse[list])
def compare_learning(
    countries: str = Query(..., description="Comma-separated ISO3 codes"),
    year: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    codes = {c.strip().upper() for c in countries.split(",") if c.strip()}
    res = LearningAnalyticsService(repo).get_learning_analysis(year=year)
    filtered = [r for r in res.records if r.iso3 in codes]
    return ApiResponse(data=filtered, meta=ApiMeta(dataSourceType="REPORTED"))


@router.get("/retention", response_model=ApiResponse[RetentionModuleResponse])
def get_education_retention(
    country: Optional[str] = Query(default=None),
    year: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    rows = repo.get_observations(
        indicator_codes=["primary_completion_rate", "lower_secondary_completion_rate", "dropout_rate"],
        country_code=country,
        year=year,
        entity_type="country",
    )
    if not rows:
        return ApiResponse(
            data=RetentionModuleResponse(
                datasetAvailable=False,
                availabilityMessage=(
                    "The four initial EduImpact datasets do not contain completion, transition, or dropout rate indicators. "
                    "Retention statistics are intentionally withheld rather than inferred from out-of-school counts."
                ),
                requiredIndicators=[
                    "Primary completion rate (%)",
                    "Lower-secondary completion rate (%)",
                    "Upper-secondary completion rate (%)",
                    "Primary-to-secondary transition rate (%)",
                    "Annual dropout rate (%)",
                ],
                records=[],
            ),
            meta=ApiMeta(
                dataSourceType="UNAVAILABLE",
                disclaimer="Supplementary retention dataset not yet ingested.",
            ),
        )

    return ApiResponse(
        data=RetentionModuleResponse(
            datasetAvailable=True,
            availabilityMessage="Supplementary retention dataset active.",
            requiredIndicators=[],
            records=[
                {
                    "iso3": ent.code,
                    "countryName": ent.name,
                    "year": obs.year,
                    "indicator": ind.indicator_code,
                    "value": obs.value,
                }
                for obs, ent, ind in rows
            ],
        ),
        meta=ApiMeta(dataSourceType="REPORTED"),
    )
