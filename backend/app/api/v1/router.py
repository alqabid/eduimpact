from fastapi import APIRouter

from app.api.v1 import (
    chat,
    education,
    general,
    interventions,
    overview,
    predictions,
    recommendations,
    resources,
    sustainability,
)

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(general.router)
api_router.include_router(overview.router)
api_router.include_router(education.router)
api_router.include_router(predictions.router)
api_router.include_router(recommendations.router)
api_router.include_router(interventions.router)
api_router.include_router(resources.router)
api_router.include_router(sustainability.router)
api_router.include_router(chat.router)
