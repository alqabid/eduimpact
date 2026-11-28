from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.repositories.education_repo import EducationRepository
from app.ml.registry import list_registered_models
from app.schemas.api import (
    ApiMeta,
    ApiResponse,
    ModelRegistryInfo,
    PredictionRequest,
    PredictionsOverviewResponse,
)
from app.services.analytics.access import AccessAnalyticsService
from app.services.analytics.gender import GenderAnalyticsService
from app.services.analytics.learning import LearningAnalyticsService
from app.services.analytics.vulnerability import (
    compute_vulnerability_score,
    rank_vulnerability,
)
from app.services.forecasting.predictor import ForecastingService

router = APIRouter(prefix="/predictions", tags=["Predictions & ML"])


@router.get("/models", response_model=ApiResponse[List[ModelRegistryInfo]])
def get_prediction_models():
    return ApiResponse(
        data=list_registered_models(),
        meta=ApiMeta(dataSourceType="MODEL_FORECAST", sourceLabel="EduImpact ML Registry"),
    )


@router.post("/out-of-school", response_model=ApiResponse[PredictionsOverviewResponse])
def predict_out_of_school(
    req: PredictionRequest,
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    prediction = ForecastingService(repo).run_prediction(req)

    # Compute transparent statistical vulnerability rankings
    access = AccessAnalyticsService(repo).get_access_analysis()
    gender = GenderAnalyticsService(repo).get_gender_analysis()
    learning = LearningAnalyticsService(repo).get_learning_analysis()

    gender_map = {g.iso3: g for g in gender.records}
    learning_map = {l.iso3: l for l in learning.records}
    access_map = {a.iso3: a for a in access.records}

    all_codes = sorted(set(access_map.keys()) | set(gender_map.keys()) | set(learning_map.keys()))
    vuln_items = []
    for code in all_codes:
        a = access_map.get(code)
        g = gender_map.get(code)
        l = learning_map.get(code)
        name = (a or g or l).countryName  # type: ignore[union-attr]
        region = (a or g or l).region  # type: ignore[union-attr]
        yr = (a or g or l).year  # type: ignore[union-attr]
        vuln_items.append(
            compute_vulnerability_score(
                iso3=code,
                country_name=name,
                region=region,
                year=yr,
                formal_education_share=a.formalEducationSharePercent if a else None,
                primary_gpi=g.primaryGpi if g else None,
                lays=l.lays if l else None,
            )
        )

    rankings = rank_vulnerability(vuln_items)[:25]
    return ApiResponse(
        data=PredictionsOverviewResponse(prediction=prediction, vulnerabilityRankings=rankings),
        meta=ApiMeta(
            dataSourceType="STATISTICAL_SCORING" if req.modelType == "education_vulnerability" else "MODEL_FORECAST",
            disclaimer="Model predictions are future estimates, never official reported statistics.",
        ),
    )


@router.post("/learning", response_model=ApiResponse[PredictionsOverviewResponse])
def predict_learning(
    req: PredictionRequest,
    db: Session = Depends(get_db),
):
    forced_req = PredictionRequest(
        iso3=req.iso3,
        modelType="learning_outcome_experimental",
        horizonYears=req.horizonYears,
    )
    return predict_out_of_school(forced_req, db)
