from typing import List, Optional

import numpy as np

from app.database.repositories.education_repo import EducationRepository
from app.ml.model_loader import load_trusted_model
from app.ml.registry import MODEL_DEFINITIONS
from app.schemas.api import PredictionOut, PredictionPointOut, PredictionRequest
from app.services.analytics.access import compute_total_oosc


class ForecastingService:
    """
    Inference service for externally trained Google Colab models.
    Never manufactures synthetic predictions when a model artifact is absent
    or historical country data is insufficient.
    """

    def __init__(self, repo: EducationRepository):
        self.repo = repo

    def run_prediction(self, req: PredictionRequest) -> PredictionOut:
        entity = self.repo.get_entity_by_code(req.iso3)
        country_name = entity.name if entity else req.iso3.upper()
        meta = MODEL_DEFINITIONS.get(req.modelType)

        if not meta:
            return PredictionOut(
                modelType=req.modelType,
                modelName="Unknown Model",
                status="UNAVAILABLE",
                unavailableReason=f"Model '{req.modelType}' is not registered.",
                iso3=req.iso3.upper(),
                countryName=country_name,
                targetIndicator="Unknown",
                unit="count",
                horizonYears=req.horizonYears,
                series=[],
                metrics={},
                methodologySummary="Unregistered model.",
                limitations=["Model key not found in backend registry."],
            )

        if req.modelType == "education_vulnerability":
            return PredictionOut(
                modelType=req.modelType,
                modelName=meta["modelName"],
                status="AVAILABLE",
                iso3=req.iso3.upper(),
                countryName=country_name,
                targetIndicator=meta["targetIndicator"],
                unit="score",
                horizonYears=req.horizonYears,
                series=[],
                metrics=meta["evaluationMetrics"],
                methodologySummary=meta["description"],
                limitations=[
                    "Statistical composite score; sensitive to missing sub-indicators.",
                    "Higher scores indicate greater systemic vulnerability, not causal attribution.",
                ],
            )

        artifact_name = meta["artifactFilename"]
        artifact = load_trusted_model(artifact_name) if artifact_name else None

        if artifact is None:
            return PredictionOut(
                modelType=req.modelType,
                modelName=meta["modelName"],
                status="UNAVAILABLE",
                unavailableReason=(
                    f"Trained model artifact '{artifact_name}' is not deployed in the backend artifacts directory. "
                    "Export the validated pipeline from Google Colab to enable live inference."
                ),
                iso3=req.iso3.upper(),
                countryName=country_name,
                targetIndicator=meta["targetIndicator"],
                unit="count" if req.modelType == "out_of_school_forecast" else "years",
                horizonYears=req.horizonYears,
                series=[],
                metrics=meta["evaluationMetrics"],
                methodologySummary=meta["description"],
                limitations=[
                    "No placeholder or random predictions are generated when the trained model artifact is absent.",
                    "Model predictions must never be presented as official reported statistics.",
                ],
            )

        if entity is None:
            return PredictionOut(
                modelType=req.modelType,
                modelName=meta["modelName"],
                status="UNAVAILABLE",
                unavailableReason=f"No entity found with code '{req.iso3}'.",
                iso3=req.iso3.upper(),
                countryName=country_name,
                targetIndicator=meta["targetIndicator"],
                unit="count" if req.modelType == "out_of_school_forecast" else "years",
                horizonYears=req.horizonYears,
                series=[],
                metrics=meta["evaluationMetrics"],
                methodologySummary=meta["description"],
                limitations=["Country code not found in database."],
            )

        # Support either a raw sklearn estimator/pipeline or a dict bundle {"pipeline": ..., "metrics": ...}
        pipeline = artifact["pipeline"] if isinstance(artifact, dict) and "pipeline" in artifact else artifact
        eval_metrics = artifact.get("metrics", meta["evaluationMetrics"]) if isinstance(artifact, dict) else meta["evaluationMetrics"]

        if req.modelType == "out_of_school_forecast":
            return self._predict_out_of_school(entity.code or req.iso3, entity.name, req.horizonYears, pipeline, eval_metrics, meta)

        return self._predict_learning(entity.code or req.iso3, entity.name, req.horizonYears, pipeline, eval_metrics, meta)

    def _predict_out_of_school(
        self,
        iso3: str,
        country_name: str,
        horizon: int,
        pipeline: object,
        eval_metrics: dict,
        meta: dict,
    ) -> PredictionOut:
        obs_rows = self.repo.get_observations(
            indicator_codes=["oosc_male_count", "oosc_female_count", "oosc_total_count"],
            country_code=iso3,
            year=None,
            entity_type="all",
        )
        by_year: dict[int, dict[str, Optional[float]]] = {}
        for obs, _, ind in obs_rows:
            by_year.setdefault(obs.year, {})[ind.indicator_code] = obs.value

        hist_points: List[tuple[int, float]] = []
        for y in sorted(by_year.keys()):
            d = by_year[y]
            total = compute_total_oosc(d.get("oosc_male_count"), d.get("oosc_female_count"), d.get("oosc_total_count"))
            if total is not None:
                hist_points.append((y, total))

        if len(hist_points) < 3:
            return PredictionOut(
                modelType="out_of_school_forecast",
                modelName=meta["modelName"],
                status="UNAVAILABLE",
                unavailableReason=f"Insufficient historical out-of-school observations ({len(hist_points)} years) for {country_name}; at least 3 years required.",
                iso3=iso3,
                countryName=country_name,
                targetIndicator=meta["targetIndicator"],
                unit="count",
                horizonYears=horizon,
                series=[],
                metrics=eval_metrics,
                methodologySummary=meta["description"],
                limitations=["Insufficient historical data for reliable forecasting."],
            )

        series: List[PredictionPointOut] = []
        for y, actual in hist_points[-6:]:
            pred_val = float(pipeline.predict(np.array([[y]]))[0])  # type: ignore[attr-defined]
            series.append(
                PredictionPointOut(
                    year=y,
                    actualValue=round(actual, 0),
                    predictedValue=round(max(0.0, pred_val), 0),
                    lowerBound=None,
                    upperBound=None,
                    isForecast=False,
                )
            )

        last_year = hist_points[-1][0]
        for step in range(1, horizon + 1):
            fy = last_year + step
            pred_val = max(0.0, float(pipeline.predict(np.array([[fy]]))[0]))  # type: ignore[attr-defined]
            band = pred_val * (0.04 * step)
            series.append(
                PredictionPointOut(
                    year=fy,
                    actualValue=None,
                    predictedValue=round(pred_val, 0),
                    lowerBound=round(max(0.0, pred_val - band), 0),
                    upperBound=round(pred_val + band, 0),
                    isForecast=True,
                )
            )

        return PredictionOut(
            modelType="out_of_school_forecast",
            modelName=meta["modelName"],
            status="AVAILABLE",
            iso3=iso3,
            countryName=country_name,
            targetIndicator=meta["targetIndicator"],
            unit="count",
            horizonYears=horizon,
            series=series,
            metrics=eval_metrics,
            methodologySummary=meta["description"],
            limitations=[
                "Future values are model estimates with widening uncertainty intervals, not official reported statistics.",
                "Does not account for sudden unrecorded policy or demographic shocks.",
            ],
        )

    def _predict_learning(
        self,
        iso3: str,
        country_name: str,
        horizon: int,
        pipeline: object,
        eval_metrics: dict,
        meta: dict,
    ) -> PredictionOut:
        obs_rows = self.repo.get_observations(
            indicator_codes=["lays", "ner_primary_female", "ner_primary_male", "ner_secondary_female", "ner_secondary_male"],
            country_code=iso3,
            year=None,
            entity_type="all",
        )
        by_year: dict[int, dict[str, Optional[float]]] = {}
        for obs, _, ind in obs_rows:
            by_year.setdefault(obs.year, {})[ind.indicator_code] = obs.value

        valid_years = [
            y for y in sorted(by_year.keys())
            if all(by_year[y].get(k) is not None for k in ("ner_primary_female", "ner_primary_male", "ner_secondary_female", "ner_secondary_male"))
        ]

        if not valid_years:
            return PredictionOut(
                modelType="learning_outcome_experimental",
                modelName=meta["modelName"],
                status="UNAVAILABLE",
                unavailableReason=f"Missing required primary/secondary net enrolment features for {country_name}.",
                iso3=iso3,
                countryName=country_name,
                targetIndicator=meta["targetIndicator"],
                unit="years",
                horizonYears=horizon,
                series=[],
                metrics=eval_metrics,
                methodologySummary=meta["description"],
                limitations=["Experimental model suppressed due to incomplete feature coverage."],
            )

        series: List[PredictionPointOut] = []
        for y in valid_years[-5:]:
            d = by_year[y]
            feats = np.array([[d["ner_primary_female"], d["ner_primary_male"], d["ner_secondary_female"], d["ner_secondary_male"]]])
            est = float(pipeline.predict(feats)[0])  # type: ignore[attr-defined]
            series.append(
                PredictionPointOut(
                    year=y,
                    actualValue=round(float(d["lays"]), 2) if d.get("lays") is not None else None,
                    predictedValue=round(est, 2),
                    lowerBound=None,
                    upperBound=None,
                    isForecast=False,
                )
            )

        return PredictionOut(
            modelType="learning_outcome_experimental",
            modelName=meta["modelName"],
            status="EXPERIMENTAL",
            iso3=iso3,
            countryName=country_name,
            targetIndicator=meta["targetIndicator"],
            unit="years",
            horizonYears=horizon,
            series=series,
            metrics=eval_metrics,
            methodologySummary=meta["description"],
            limitations=[
                "Experimental model: outputs are statistical estimates, not standardized national assessments.",
            ],
        )
