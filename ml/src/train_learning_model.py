"""PHASE 4B & 5: Learning Outcome Prediction — Experimental (Model B)."""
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
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from src.config import BACKEND_ARTIFACTS_DIR, EXPORTS_DIR, FIGURES_DIR, REPORTS_DIR
from src.preprocess import preprocess_and_engineer


def train_and_evaluate_learning(export_if_valid: bool = True) -> Dict[str, Any]:
    dfs = preprocess_and_engineer()
    lays = dfs["lays"][dfs["lays"]["entity_type"] == "country"]
    gender = dfs["gender"][dfs["gender"]["entity_type"] == "country"]

    merged = pd.merge(lays, gender, on=["Code", "Year"], how="inner", suffixes=("", "_g"))

    ner_features = [
        "ner_primary_female",
        "ner_primary_male",
        "ner_secondary_female",
        "ner_secondary_male",
    ]
    all_6_features = ner_features + ["ger_tertiary_female", "ger_tertiary_male"]

    complete_4 = merged.dropna(subset=ner_features + ["lays"]).copy()
    complete_6 = merged.dropna(subset=all_6_features + ["lays"]).copy()

    # Country-grouped split to prevent cross-year data leakage for the same country
    gss = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=42)
    train_idx, test_idx = next(gss.split(complete_4, complete_4["lays"], groups=complete_4["Code"]))

    train_df = complete_4.iloc[train_idx]
    test_df = complete_4.iloc[test_idx]

    X_train, y_train = train_df[ner_features].values, train_df["lays"].values
    X_test, y_test = test_df[ner_features].values, test_df["lays"].values

    # Mean Baseline
    mean_pred = np.full_like(y_test, fill_value=float(np.mean(y_train)), dtype=float)
    results: Dict[str, Dict[str, float]] = {
        "Mean Baseline": {
            "mae": round(float(mean_absolute_error(y_test, mean_pred)), 3),
            "rmse": round(float(root_mean_squared_error(y_test, mean_pred)), 3),
            "r2": round(float(r2_score(y_test, mean_pred)), 4),
        }
    }

    candidates = {
        "Linear Regression": Pipeline([("scaler", StandardScaler()), ("model", LinearRegression())]),
        "Random Forest": Pipeline([("model", RandomForestRegressor(n_estimators=200, max_depth=8, random_state=42))]),
        "Gradient Boosting": Pipeline([("model", GradientBoostingRegressor(n_estimators=120, max_depth=3, learning_rate=0.05, random_state=42))]),
    }

    trained: Dict[str, Pipeline] = {}
    best_preds = None
    best_rmse = float("inf")
    best_name = ""

    for name, pipe in candidates.items():
        pipe.fit(X_train, y_train)
        preds = pipe.predict(X_test)
        rmse = float(root_mean_squared_error(y_test, preds))
        results[name] = {
            "mae": round(float(mean_absolute_error(y_test, preds)), 3),
            "rmse": round(rmse, 3),
            "r2": round(float(r2_score(y_test, preds)), 4),
        }
        trained[name] = pipe
        if rmse < best_rmse:
            best_rmse = rmse
            best_name = name
            best_preds = preds

    best_metrics = results[best_name]
    validated_for_export = best_metrics["r2"] >= 0.65 and len(complete_4) >= 100

    # Actual vs Predicted plot
    if best_preds is not None:
        fig, ax = plt.subplots(figsize=(6.5, 5.5))
        ax.scatter(y_test, best_preds, alpha=0.8, color="#0F766E", edgecolors="#111315")
        lims = [min(y_test.min(), best_preds.min()) - 0.5, max(y_test.max(), best_preds.max()) + 0.5]
        ax.plot(lims, lims, "--", color="#111315", linewidth=1.5, label="Ideal Fit")
        ax.set_title(f"Model B ({best_name}): Actual vs Predicted LAYS (R²={best_metrics['r2']})")
        ax.set_xlabel("Actual LAYS (Years)")
        ax.set_ylabel("Predicted LAYS (Years)")
        ax.legend()
        plt.tight_layout()
        plt.savefig(FIGURES_DIR / "05_learning_model_eval.png", dpi=150)
        plt.close(fig)

    report = {
        "model_key": "learning_outcome_experimental",
        "common_lays_gender_rows": int(len(merged)),
        "complete_6_feature_rows": int(len(complete_6)),
        "complete_4_ner_feature_rows": int(len(complete_4)),
        "train_rows": int(len(train_df)),
        "test_rows": int(len(test_df)),
        "selected_algorithm": best_name,
        "metrics_comparison": results,
        "best_metrics": best_metrics,
        "validated_for_export": validated_for_export,
        "features": ner_features,
    }
    (REPORTS_DIR / "05_learning_evaluation.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

    if export_if_valid and validated_for_export:
        # Refit on all complete_4 observations for deployment
        final_pipe = trained[best_name]
        final_pipe.fit(complete_4[ner_features].values, complete_4["lays"].values)
        bundle = {
            "pipeline": final_pipe,
            "selected_algorithm": best_name,
            "metrics": best_metrics,
            "features": ner_features,
            "experimental": True,
        }
        joblib.dump(bundle, EXPORTS_DIR / "learning_prediction_pipeline.joblib")
        joblib.dump(bundle, BACKEND_ARTIFACTS_DIR / "learning_prediction_pipeline.joblib")

    return report


if __name__ == "__main__":
    res = train_and_evaluate_learning(export_if_valid=True)
    print(json.dumps(res, indent=2))
