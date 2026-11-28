"""PHASE 1: Exploratory Data Analysis (EDA) across all four EduImpact datasets."""
import json
from pathlib import Path
from typing import Dict

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

from src.config import FIGURES_DIR, RAW_DATA_DIR, REPORTS_DIR

sns.set_theme(style="whitegrid", palette="muted")


def load_raw_datasets(raw_dir: Path = RAW_DATA_DIR) -> Dict[str, pd.DataFrame]:
    return {
        "basic_edu_share": pd.read_csv(raw_dir / "basic_edu_share.csv"),
        "gender_edu_gap": pd.read_csv(raw_dir / "gender_edu_gap.csv"),
        "learning_adjusted_years": pd.read_csv(raw_dir / "learning_adjusted_years.csv"),
        "out_of_school_children": pd.read_csv(raw_dir / "out_of_school_children.csv"),
    }


def run_exploration() -> dict:
    datasets = load_raw_datasets()
    summary: dict = {"datasets": {}, "cross_dataset_overlap": {}}

    for name, df in datasets.items():
        years = pd.to_numeric(df["Year"], errors="coerce").dropna()
        summary["datasets"][name] = {
            "rows": int(len(df)),
            "columns": list(df.columns),
            "dtypes": {col: str(dtype) for col, dtype in df.dtypes.items()},
            "missing_values": {col: int(df[col].isna().sum()) for col in df.columns},
            "duplicate_entity_code_year": int(df.duplicated(subset=["Entity", "Code", "Year"]).sum()),
            "unique_entities": int(df["Entity"].nunique()),
            "unique_iso_codes": int(df["Code"].dropna().nunique()),
            "year_min": int(years.min()) if len(years) else None,
            "year_max": int(years.max()) if len(years) else None,
        }

    # Cross-dataset overlap check (LAYS vs Gender)
    lays_df = datasets["learning_adjusted_years"].dropna(subset=["Code"]).copy()
    gen_df = datasets["gender_edu_gap"].dropna(subset=["Code"]).copy()
    merged_lg = pd.merge(lays_df, gen_df, on=["Code", "Year"], how="inner")
    gen_feature_cols = [
        "Combined gross enrolment ratio for tertiary education, female",
        "Combined gross enrolment ratio for tertiary education, male",
        "Combined total net enrolment rate, secondary, male",
        "Combined total net enrolment rate, secondary, female",
        "Combined total net enrolment rate, primary, female",
        "Combined total net enrolment rate, primary, male",
    ]
    complete_lg = merged_lg.dropna(subset=gen_feature_cols + ["Learning-Adjusted Years of School"])

    summary["cross_dataset_overlap"] = {
        "lays_gender_common_country_years": int(len(merged_lg)),
        "lays_gender_complete_6_features": int(len(complete_lg)),
    }

    # Exploratory Visualization 1: Year Coverage & Record Counts
    fig, axes = plt.subplots(2, 2, figsize=(12, 8))
    for ax, (name, df) in zip(axes.flat, datasets.items()):
        yr_counts = df.groupby("Year").size()
        ax.plot(yr_counts.index, yr_counts.values, color="#111315", linewidth=2)
        ax.fill_between(yr_counts.index, yr_counts.values, alpha=0.12, color="#0F766E")
        ax.set_title(f"{name} (n={len(df):,})", fontsize=11, fontweight="bold")
        ax.set_xlabel("Year")
        ax.set_ylabel("Observations")
    plt.tight_layout()
    plt.savefig(FIGURES_DIR / "01_year_coverage.png", dpi=150)
    plt.close(fig)

    # Exploratory Visualization 2: LAYS Distribution & Correlation with Enrolment
    if len(complete_lg) > 0:
        fig, ax = plt.subplots(figsize=(8, 5))
        sns.scatterplot(
            data=complete_lg,
            x="Combined total net enrolment rate, primary, female",
            y="Learning-Adjusted Years of School",
            hue="Year",
            palette="viridis",
            alpha=0.8,
            ax=ax,
        )
        ax.set_title("Primary Female NER vs. Learning-Adjusted Years of Schooling (Matched Years)")
        ax.set_xlabel("Primary Net Enrolment Rate, Female (%)")
        ax.set_ylabel("Learning-Adjusted Years of School (LAYS)")
        plt.tight_layout()
        plt.savefig(FIGURES_DIR / "02_lays_vs_enrolment.png", dpi=150)
        plt.close(fig)

    # Exploratory Visualization 3: Out-of-School Gender Distribution
    oosc = datasets["out_of_school_children"].copy()
    m_col = "Out-of-school children, adolescents and youth of primary and secondary school age, male (number)"
    f_col = "Out-of-school children, adolescents and youth of primary and secondary school age, female (number)"
    oosc_clean = oosc.dropna(subset=[m_col, f_col]).copy()
    oosc_clean["total_oosc"] = oosc_clean[m_col] + oosc_clean[f_col]
    # Filter to ISO3 countries (exclude aggregates)
    oosc_countries = oosc_clean[oosc_clean["Code"].fillna("").str.len() == 3]
    latest_yr = int(oosc_countries["Year"].max())
    top10 = oosc_countries[oosc_countries["Year"] == latest_yr].nlargest(10, "total_oosc")

    fig, ax = plt.subplots(figsize=(9, 5))
    ax.barh(top10["Entity"][::-1], top10["total_oosc"][::-1] / 1e6, color="#111315")
    ax.set_title(f"Top 10 Countries by Out-of-School Population Count ({latest_yr})")
    ax.set_xlabel("Out-of-School Population (Millions, Headcount)")
    plt.tight_layout()
    plt.savefig(FIGURES_DIR / "03_top10_oosc_counts.png", dpi=150)
    plt.close(fig)

    report_path = REPORTS_DIR / "01_exploration_report.json"
    report_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


if __name__ == "__main__":
    res = run_exploration()
    print(json.dumps(res, indent=2))
