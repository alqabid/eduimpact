from typing import List, Optional

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.cache import api_cache
from app.core.config import settings
from app.database.connection import get_db
from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import (
    ApiMeta,
    ApiResponse,
    CountryOut,
    CoverageSummary,
    HealthResponse,
    IndicatorOut,
)
from app.utils.entities import get_country_geo_metadata

router = APIRouter(tags=["General"])


@router.get("/health", response_model=HealthResponse)
def health_check(db: Session = Depends(get_db)):
    db_ok = False
    try:
        db.execute(text("SELECT 1"))
        db_ok = True
    except Exception:
        db_ok = False
    return HealthResponse(
        status="ok" if db_ok else "degraded",
        service=settings.APP_NAME,
        version=settings.APP_VERSION,
        databaseConnected=db_ok,
        environment=settings.ENVIRONMENT,
    )


@router.get("/meta/coverage", response_model=ApiResponse[CoverageSummary])
def get_coverage(db: Session = Depends(get_db)):
    repo = EducationRepository(db)
    summary = repo.get_coverage_summary()
    retention_rows = repo.get_observations(["primary_completion_rate", "dropout_rate"], entity_type="all")
    sdg_rows = repo.get_observations(["sdg_12_8_1_index"], entity_type="all")

    return ApiResponse(
        data=CoverageSummary(
            **summary,
            retentionDatasetAvailable=len(retention_rows) > 0,
            sustainabilityDatasetAvailable=len(sdg_rows) > 0,
        ),
        meta=ApiMeta(dataSourceType="REPORTED", sourceLabel="PostgreSQL Coverage Telemetry"),
    )


@router.get("/countries", response_model=ApiResponse[List[CountryOut]])
def list_countries(
    response: Response,
    entity_type: str = Query(default="country", description="Filter: country | region | aggregate | all"),
    limit: int = Query(default=250, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    response.headers["Cache-Control"] = "public, max-age=300"

    def _load() -> List[CountryOut]:
        repo = EducationRepository(db)
        entities = repo.list_entities(entity_type=entity_type)[offset : offset + limit]
        years_by_entity = repo.get_available_years_by_entity()
        results: List[CountryOut] = []
        for ent in entities:
            iso_num, default_reg = get_country_geo_metadata(ent.code)
            results.append(
                CountryOut(
                    iso3=ent.code or "",
                    isoNumeric=ent.iso_numeric or iso_num,
                    name=ent.name,
                    region=ent.region or default_reg,
                    incomeGroup=ent.income_group or "Not classified",
                    availableYears=years_by_entity.get(ent.id, []),
                )
            )
        return results

    results = api_cache.get_or_set(
        (id(db.get_bind()), "countries", entity_type, limit, offset),
        _load,
    )
    return ApiResponse(
        data=results,
        meta=ApiMeta(dataSourceType="REPORTED", sourceLabel="EduImpact Entity Registry"),
    )


@router.get("/indicators", response_model=ApiResponse[List[IndicatorOut]])
def list_indicators(
    category: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    indicators = repo.list_indicators(category=category)
    return ApiResponse(
        data=[
            IndicatorOut(
                indicatorCode=i.indicator_code,
                indicatorName=i.indicator_name,
                category=i.category,
                unit=i.unit,
                description=i.description,
                source=i.source,
            )
            for i in indicators
        ],
        meta=ApiMeta(dataSourceType="REPORTED", sourceLabel="EduImpact Indicator Catalog"),
    )
