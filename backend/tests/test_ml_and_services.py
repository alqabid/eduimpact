from pathlib import Path

import joblib
import numpy as np
from sklearn.linear_model import LinearRegression
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database.repositories.education_repo import EducationRepository
from app.ml.model_loader import clear_model_cache
from app.ml.registry import list_registered_models
from app.schemas.api import AllocationSimulationRequest, PredictionRequest
from app.services.forecasting.predictor import ForecastingService
from app.services.recommendation_engine import RecommendationEngineService
from app.services.resource_allocation import ResourceAllocationService


def test_prediction_model_unavailable_when_missing(seeded_db: Session, tmp_path: Path, monkeypatch):
    monkeypatch.setattr(settings, "ARTIFACTS_DIR", tmp_path)
    clear_model_cache()

    models = list_registered_models()
    oosc_model = next(m for m in models if m.modelKey == "out_of_school_forecast")
    assert oosc_model.artifactExists is False
    assert oosc_model.status == "UNAVAILABLE"

    repo = EducationRepository(seeded_db)
    pred = ForecastingService(repo).run_prediction(
        PredictionRequest(iso3="KEN", modelType="out_of_school_forecast", horizonYears=3)
    )
    assert pred.status == "UNAVAILABLE"
    assert pred.series == []


def test_prediction_inference_with_trusted_joblib(seeded_db: Session, tmp_path: Path, monkeypatch):
    monkeypatch.setattr(settings, "ARTIFACTS_DIR", tmp_path)
    clear_model_cache()

    # Train a tiny synthetic sklearn pipeline in test tmp_path to verify inference wiring
    reg = LinearRegression()
    reg.fit(np.array([[2018], [2019], [2020]]), np.array([920000.0, 880000.0, 840000.0]))
    joblib.dump({"pipeline": reg, "metrics": {"r2": 1.0}}, tmp_path / "oosc_forecasting_pipeline.joblib")

    repo = EducationRepository(seeded_db)
    pred = ForecastingService(repo).run_prediction(
        PredictionRequest(iso3="KEN", modelType="out_of_school_forecast", horizonYears=2)
    )
    assert pred.status == "AVAILABLE"
    assert len(pred.series) == 5  # 3 historical + 2 forecast
    assert pred.series[-1].isForecast is True
    assert pred.series[-1].predictedValue is not None


def test_recommendation_engine_generates_evidenced_findings(seeded_db: Session):
    repo = EducationRepository(seeded_db)
    res = RecommendationEngineService(repo).generate(country_code="NGA")
    assert len(res.priorities) >= 2
    assert len(res.recommendations) >= 2
    categories = {r.category for r in res.recommendations}
    assert "Education access" in categories
    assert "Gender equality" in categories


def test_resource_allocation_scenario():
    class DummyRepo:
        def list_resource_inventories(self, country_code=None):
            return []

    svc = ResourceAllocationService(DummyRepo())  # type: ignore[arg-type]
    res = svc.simulate_allocation(
        AllocationSimulationRequest(
            materialType="Primary Textbooks",
            maxDistanceKm=500,
            scenarioInventories=[
                {"id": "a", "schoolName": "School A", "district": "D1", "materialType": "Primary Textbooks", "availableReusableUnits": 500, "requiredUnits": 0},
                {"id": "b", "schoolName": "School B", "district": "D1", "materialType": "Primary Textbooks", "availableReusableUnits": 0, "requiredUnits": 300},
            ],
        )
    )
    assert res.totalUnitsRedistributed == 300
    assert res.shortageReductionPercent == 100.0
    assert res.isSimulatedDemo is True
