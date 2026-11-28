from typing import Optional

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.core.cache import api_cache
from app.database.connection import get_db
from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import ApiMeta, ApiResponse, OverviewResponse
from app.services.overview_service import OverviewService

router = APIRouter(tags=["Overview"])


@router.get("/overview", response_model=ApiResponse[OverviewResponse])
def get_overview(
    response: Response,
    country: Optional[str] = Query(default=None, description="ISO3 country code or 'ALL'"),
    year: Optional[int] = Query(default=None, ge=1800, le=2100),
    db: Session = Depends(get_db),
):
    response.headers["Cache-Control"] = "public, max-age=300"
    data = api_cache.get_or_set(
        (id(db.get_bind()), "overview", (country or "ALL").upper(), year),
        lambda: OverviewService(EducationRepository(db)).get_overview(
            country_code=country, year=year
        ),
    )
    return ApiResponse(
        data=data,
        meta=ApiMeta(dataSourceType="REPORTED", sourceLabel="EduImpact PostgreSQL Analytics"),
    )
