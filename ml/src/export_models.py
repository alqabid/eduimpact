"""PHASE 6: End-to-End Local ML Pipeline Runner & Artifact Exporter."""
import json

from src.config import EXPORTS_DIR, REPORTS_DIR
from src.explore import run_exploration
from src.train_learning_model import train_and_evaluate_learning
from src.train_oosc_model import train_and_evaluate_oosc
from src.vulnerability_index import run_vulnerability_analysis


def main() -> None:
    print("1/4 Running Phase 1: Data Exploration...")
    eda = run_exploration()
    print("    Cross-dataset overlap (LAYS + Gender):", eda["cross_dataset_overlap"])

    print("2/4 Running Phase 4A & 5: Out-of-School Forecasting (Model A)...")
    oosc_report = train_and_evaluate_oosc(export=True)
    print("    Selected:", oosc_report["selected_algorithm"], "| Metrics:", oosc_report["best_metrics"])

    print("3/4 Running Phase 4B & 5: Learning Outcome Prediction (Model B)...")
    learning_report = train_and_evaluate_learning(export_if_valid=True)
    print(
        "    Selected:",
        learning_report["selected_algorithm"],
        "| Validated for export:",
        learning_report["validated_for_export"],
        "| Metrics:",
        learning_report["best_metrics"],
    )

    print("4/4 Running Phase 4C: Statistical Vulnerability Scoring (Model C)...")
    vuln_df = run_vulnerability_analysis()
    scored_cnt = int(vuln_df["compositeScore"].notna().sum())
    print(f"    Scored {scored_cnt} countries.")

    manifest = {
        "oosc_model": oosc_report,
        "learning_model": learning_report,
        "vulnerability_scored_countries": scored_cnt,
    }
    (EXPORTS_DIR / "model_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    (REPORTS_DIR / "full_ml_summary.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print("All ML phases completed successfully.")


if __name__ == "__main__":
    main()
