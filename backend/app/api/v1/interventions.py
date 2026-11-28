from typing import Optional

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.core.cache import api_cache
from app.database.connection import get_db
from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import (
    ApiMeta,
    ApiResponse,
    InterventionPlanRequest,
    InterventionPlanResponse,
    InterventionsOverviewResponse,
)
from app.services.intervention_engine import InterventionEngineService

router = APIRouter(prefix="/interventions", tags=["Matched Interventions & SDG 12"])


@router.get("", response_model=ApiResponse[InterventionsOverviewResponse])
def get_interventions_overview(
    response: Response,
    country: Optional[str] = Query(default=None),
    year: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    response.headers["Cache-Control"] = "public, max-age=300"
    res = api_cache.get_or_set(
        (id(db.get_bind()), "interventions", (country or "ALL").upper(), year),
        lambda: InterventionEngineService(EducationRepository(db)).get_overview(
            country_code=country, year=year
        ),
    )
    return ApiResponse(
        data=res,
        meta=ApiMeta(
            dataSourceType="STATISTICAL_SCORING",
            sourceLabel="EduImpact Efficiency & ND-GAIN Resilience Engine",
            disclaimer=(
                "Transparent multi-indicator priority scoring with stated proxies (Primary-to-Secondary "
                "NER drop-off) and ND-GAIN climate vulnerability/readiness."
            ),
        ),
    )


@router.post("/plan", response_model=ApiResponse[InterventionPlanResponse])
def build_intervention_plan(
    req: InterventionPlanRequest,
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    res = InterventionEngineService(repo).build_plan(req)
    return ApiResponse(
        data=res,
        meta=ApiMeta(
            dataSourceType="STATISTICAL_SCORING",
            sourceLabel="EduImpact SDG 12 Intervention Planner",
            disclaimer=(
                "Impact figures (students reached, single-use sets avoided, kg paper saved) are scenario "
                "estimates derived from stated circular-reuse assumptions."
            ),
        ),
    )
