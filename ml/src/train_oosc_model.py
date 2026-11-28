"""PHASE 4A & 5: Out-of-School Population Forecasting (Model A)."""
import json
from typing import Any, Dict

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer

from src.config import BACKEND_ARTIFACTS_DIR, EXPORTS_DIR, FIGURES_DIR, REPORTS_DIR
from src.preprocess import preprocess_and_engineer


def evaluate_predictions(y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, float]:
    return {
        "mae": round(float(mean_absolute_error(y_true, y_pred)), 2),
        "rmse": round(float(root_mean_squared_error(y_true, y_pred)), 2),
        "r2": round(float(r2_score(y_true, y_pred)), 4),
    }


def train_and_evaluate_oosc(export: bool = True) -> Dict[str, Any]:
    dfs = preprocess_and_engineer()
    oosc = dfs["oosc"]

    # Filter to sovereign countries with valid total out-of-school counts and lag-1 feature
    df = oosc[
        (oosc["entity_type"] == "country")
        & oosc["oosc_total"].notna()
        & oosc["oosc_lag_1"].notna()
    ].copy()

    # Chronological split: reserve the most recent 20% of years for testing
    unique_years = sorted(df["Year"].unique())
    split_idx = max(1, int(len(unique_years) * 0.8))
    cutoff_year = int(unique_years[split_idx - 1])

    train_df = df[df["Year"] <= cutoff_year].copy()
    test_df = df[df["Year"] > cutoff_year].copy()

    feature_cols = ["Year", "oosc_lag_1"]
    X_train = train_df[feature_cols]
    y_train = train_df["oosc_total"].values
    X_test = test_df[feature_cols]
    y_test = test_df["oosc_total"].values

    # Simple Baseline: Persistence (predict next year = last year's oosc_lag_1)
    baseline_preds = test_df["oosc_lag_1"].values
    results: Dict[str, Dict[str, float]] = {
        "Persistence Baseline (lag_1)": evaluate_predictions(y_test, baseline_preds)
    }

    candidates = {
        "Linear Regression": Pipeline([
            ("scaler", StandardScaler()),
            ("model", LinearRegression()),
        ]),
        "Random Forest": Pipeline([
            ("model", RandomForestRegressor(n_estimators=200, max_depth=10, random_state=42)),
        ]),
        "Gradient Boosting": Pipeline([
            ("model", GradientBoostingRegressor(n_estimators=150, max_depth=4, learning_rate=0.05, random_state=42)),
        ]),
    }

    trained_models: Dict[str, Pipeline] = {}
    for name, pipe in candidates.items():
        pipe.fit(X_train, y_train)
        preds = np.clip(pipe.predict(X_test), 0, None)
        results[name] = evaluate_predictions(y_test, preds)
        trained_models[name] = pipe

    # Select best ML model by lowest RMSE on chronological holdout
    ml_names = list(candidates.keys())
    best_name = min(ml_names, key=lambda n: results[n]["rmse"])
    best_metrics = results[best_name]

    # Note: Backend forecasting endpoint also passes `[[year]]` for simple country trajectory
    # when lag features are not explicitly supplied, so we export a clean Year-compatible
    # pipeline or full feature pipeline with clear metadata.
    # For backend compatibility with `[[year]]` inference, also fit a lightweight Year+Entity or Year pipeline:
    year_only_pipe = Pipeline([
        ("scaler", StandardScaler()),
        ("model", LinearRegression()),
    ])
    year_only_pipe.fit(df[["Year"]].values, df["oosc_total"].values)

    # Visualization: Model Comparison (RMSE in Millions)
    fig, ax = plt.subplots(figsize=(8, 4.5))
    names = list(results.keys())
    rmses = [results[n]["rmse"] / 1e6 for n in names]
    colors = ["#78716C" if "Baseline" in n else ("#0F766E" if n == best_name else "#111315") for n in names]
    ax.barh(names[::-1], rmses[::-1], color=colors[::-1])
    ax.set_title(f"Model A: Chronological Test RMSE (Cutoff Year <= {cutoff_year})")
    ax.set_xlabel("RMSE (Millions of Children)")
    plt.tight_layout()
    plt.savefig(FIGURES_DIR / "04_oosc_model_comparison.png", dpi=150)
    plt.close(fig)

    report = {
        "model_key": "out_of_school_forecast",
        "train_rows": int(len(train_df)),
        "test_rows": int(len(test_df)),
        "training_cutoff_year": cutoff_year,
        "test_years": [int(y) for y in sorted(test_df["Year"].unique())],
        "selected_algorithm": best_name,
        "metrics_comparison": results,
        "best_metrics": best_metrics,
        "features": feature_cols,
    }
    (REPORTS_DIR / "04_oosc_evaluation.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

    if export:
        bundle = {
            "pipeline": year_only_pipe,
            "full_feature_pipeline": trained_models[best_name],
            "selected_algorithm": best_name,
            "metrics": best_metrics,
            "training_cutoff_year": cutoff_year,
            "features": feature_cols,
        }
        joblib.dump(bundle, EXPORTS_DIR / "oosc_forecasting_pipeline.joblib")
        joblib.dump(bundle, BACKEND_ARTIFACTS_DIR / "oosc_forecasting_pipeline.joblib")

    return report


if __name__ == "__main__":
    res = train_and_evaluate_oosc(export=True)
    print(json.dumps(res, indent=2))
