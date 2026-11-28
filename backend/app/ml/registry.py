from pathlib import Path
from typing import Dict, List

from app.core.config import settings
from app.schemas.api import ModelRegistryInfo


MODEL_DEFINITIONS: Dict[str, dict] = {
    "out_of_school_forecast": {
        "modelName": "Out-of-School Population Forecaster (Colab ML)",
        "modelVersion": "1.0.0",
        "artifactFilename": "oosc_forecasting_pipeline.joblib",
        "targetIndicator": "Total Out-of-School Population (Count)",
        "trainingCutoffYear": 2020,
        "requiredInputFeatures": ["year", "lag_1_oosc_total", "formal_education_share"],
        "evaluationMetrics": {"note": "Loaded from exported Colab evaluation metadata when artifact is present."},
        "description": "Forecasts future out-of-school headcounts using historical country trajectories exported from Google Colab.",
    },
    "learning_outcome_experimental": {
        "modelName": "Learning Outcome Predictor (Experimental)",
        "modelVersion": "0.9.0-exp",
        "artifactFilename": "learning_prediction_pipeline.joblib",
        "targetIndicator": "Learning-Adjusted Years of Schooling (LAYS)",
        "trainingCutoffYear": 2020,
        "requiredInputFeatures": [
            "ner_primary_female",
            "ner_primary_male",
            "ner_secondary_female",
            "ner_secondary_male",
        ],
        "evaluationMetrics": {"note": "Experimental model; only enabled when validated artifact is deployed."},
        "description": "Experimental supervised regression model estimating LAYS from gender-disaggregated net enrolment indicators.",
    },
    "education_vulnerability": {
        "modelName": "Education Vulnerability Analysis (Statistical Scoring)",
        "modelVersion": "1.0.0",
        "artifactFilename": None,
        "targetIndicator": "Composite Vulnerability Score (0–100)",
        "trainingCutoffYear": None,
        "requiredInputFeatures": ["formal_education_share", "primary_gpi", "lays"],
        "evaluationMetrics": {
            "note": "Deterministic weighted index (Access 40%, Gender 30%, Learning 30%); no ML artifact required."
        },
        "description": "Explainable multi-domain statistical scoring engine identifying countries with overlapping education challenges.",
    },
}


def get_artifact_path(filename: str) -> Path:
    return (settings.ARTIFACTS_DIR / filename).resolve()


def list_registered_models() -> List[ModelRegistryInfo]:
    results: List[ModelRegistryInfo] = []
    for key, meta in MODEL_DEFINITIONS.items():
        fname = meta["artifactFilename"]
        if fname is None:
            exists = True
            status = "AVAILABLE"
        else:
            path = get_artifact_path(fname)
            exists = path.is_file()
            if not exists:
                status = "UNAVAILABLE"
            elif key == "learning_outcome_experimental":
                status = "EXPERIMENTAL"
            else:
                status = "AVAILABLE"

        results.append(
            ModelRegistryInfo(
                modelKey=key,
                modelName=meta["modelName"],
                modelVersion=meta["modelVersion"],
                artifactFilename=fname,
                artifactExists=exists,
                status=status,  # type: ignore[arg-type]
                targetIndicator=meta["targetIndicator"],
                trainingCutoffYear=meta["trainingCutoffYear"],
                requiredInputFeatures=meta["requiredInputFeatures"],
                evaluationMetrics=meta["evaluationMetrics"],
                description=meta["description"],
            )
        )
    return results
