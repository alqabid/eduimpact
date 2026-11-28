from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import ApiMeta, ApiResponse, OverviewResponse
from app.services.overview_service import OverviewService

router = APIRouter(tags=["Overview"])


@router.get("/overview", response_model=ApiResponse[OverviewResponse])
def get_overview(
    country: Optional[str] = Query(default=None, description="ISO3 country code or 'ALL'"),
    year: Optional[int] = Query(default=None, ge=1800, le=2100),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    data = OverviewService(repo).get_overview(country_code=country, year=year)
    return ApiResponse(
        data=data,
        meta=ApiMeta(dataSourceType="REPORTED", sourceLabel="EduImpact PostgreSQL Analytics"),
    )
