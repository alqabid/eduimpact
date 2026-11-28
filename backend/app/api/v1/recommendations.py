from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import ApiMeta, ApiResponse, RecommendationsResponse
from app.services.recommendation_engine import RecommendationEngineService

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


@router.get("", response_model=ApiResponse[RecommendationsResponse])
def get_recommendations(
    country: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    res = RecommendationEngineService(repo).generate(country_code=country, category=category)
    return ApiResponse(
        data=res,
        meta=ApiMeta(
            dataSourceType="REPORTED",
            disclaimer="Rule-based findings grounded in observed indicators; suggested interventions require local context investigation.",
        ),
    )


@router.get("/{entity_code}", response_model=ApiResponse[RecommendationsResponse])
def get_entity_recommendations(
    entity_code: str,
    category: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    res = RecommendationEngineService(repo).generate(country_code=entity_code, category=category)
    return ApiResponse(
        data=res,
        meta=ApiMeta(dataSourceType="REPORTED"),
    )
