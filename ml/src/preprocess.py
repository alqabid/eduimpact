"""PHASE 2 & 3: Data Preprocessing & Feature Engineering."""
from pathlib import Path
from typing import Dict

import numpy as np
import pandas as pd

from src.config import RAW_DATA_DIR, REPORTS_DIR
from src.utils import classify_entity


def preprocess_and_engineer(raw_dir: Path = RAW_DATA_DIR) -> Dict[str, pd.DataFrame]:
    """
    Clean datasets, standardize ISO3 codes, classify entities, preserve NaNs,
    and engineer domain features:
      - Gender enrolment gaps (Female - Male) per level
      - Gender Parity Indices (Female / Male, safe zero-denominator) per level
      - Total out-of-school population (Male + Female, only when both non-null)
      - Lag features & YoY growth rates for forecasting
    """
    # 1. Basic Education Share
    basic = pd.read_csv(raw_dir / "basic_edu_share.csv").drop_duplicates(subset=["Entity", "Code", "Year"])
    basic = basic.rename(
        columns={
            "Share of population with no formal education, 1820-2020": "no_formal_edu_share",
            "Share of population with some formal education, 1820-2020": "formal_edu_share",
        }
    )
    basic["entity_type"] = [
        classify_entity(str(e), None if pd.isna(c) else str(c))
        for e, c in zip(basic["Entity"], basic["Code"])
    ]

    # 2. Gender Education Gap
    gender = pd.read_csv(raw_dir / "gender_edu_gap.csv").drop_duplicates(subset=["Entity", "Code", "Year"])
    gender = gender.rename(
        columns={
            "Combined gross enrolment ratio for tertiary education, female": "ger_tertiary_female",
            "Combined gross enrolment ratio for tertiary education, male": "ger_tertiary_male",
            "Combined total net enrolment rate, secondary, male": "ner_secondary_male",
            "Combined total net enrolment rate, secondary, female": "ner_secondary_female",
            "Combined total net enrolment rate, primary, female": "ner_primary_female",
            "Combined total net enrolment rate, primary, male": "ner_primary_male",
        }
    )
    gender["entity_type"] = [
        classify_entity(str(e), None if pd.isna(c) else str(c))
        for e, c in zip(gender["Entity"], gender["Code"])
    ]
    # Engineered Gender Gaps (Female - Male)
    gender["gap_primary"] = gender["ner_primary_female"] - gender["ner_primary_male"]
    gender["gap_secondary"] = gender["ner_secondary_female"] - gender["ner_secondary_male"]
    gender["gap_tertiary"] = gender["ger_tertiary_female"] - gender["ger_tertiary_male"]

    # Engineered Gender Parity Indices (Female / Male, zero-safe)
    gender["gpi_primary"] = np.where(
        gender["ner_primary_male"] > 0,
        gender["ner_primary_female"] / gender["ner_primary_male"],
        np.nan,
    )
    gender["gpi_secondary"] = np.where(
        gender["ner_secondary_male"] > 0,
        gender["ner_secondary_female"] / gender["ner_secondary_male"],
        np.nan,
    )
    gender["gpi_tertiary"] = np.where(
        gender["ger_tertiary_male"] > 0,
        gender["ger_tertiary_female"] / gender["ger_tertiary_male"],
        np.nan,
    )

    # 3. Learning-Adjusted Years of Schooling (LAYS)
    lays = pd.read_csv(raw_dir / "learning_adjusted_years.csv").drop_duplicates(subset=["Entity", "Code", "Year"])
    lays = lays.rename(columns={"Learning-Adjusted Years of School": "lays"})
    lays["entity_type"] = [
        classify_entity(str(e), None if pd.isna(c) else str(c))
        for e, c in zip(lays["Entity"], lays["Code"])
    ]

    # 4. Out-of-School Children (Counts only, preserve NaN)
    oosc = pd.read_csv(raw_dir / "out_of_school_children.csv").drop_duplicates(subset=["Entity", "Code", "Year"])
    oosc = oosc.rename(
        columns={
            "Out-of-school children, adolescents and youth of primary and secondary school age, male (number)": "oosc_male",
            "Out-of-school children, adolescents and youth of primary and secondary school age, female (number)": "oosc_female",
        }
    )
    oosc["entity_type"] = [
        classify_entity(str(e), None if pd.isna(c) else str(c))
        for e, c in zip(oosc["Entity"], oosc["Code"])
    ]
    # Total OOSC only when both male and female are non-null
    oosc["oosc_total"] = np.where(
        oosc["oosc_male"].notna() & oosc["oosc_female"].notna(),
        oosc["oosc_male"] + oosc["oosc_female"],
        np.nan,
    )

    # Sort by Entity/Code & Year to engineer lag and growth features safely
    oosc = oosc.sort_values(["Code", "Year"]).reset_index(drop=True)
    oosc["prev_year"] = oosc.groupby("Code")["Year"].shift(1)
    oosc["oosc_lag_1"] = np.where(
        (oosc["Year"] - oosc["prev_year"]) == 1,
        oosc.groupby("Code")["oosc_total"].shift(1),
        np.nan,
    )
    oosc["oosc_yoy_growth"] = np.where(
        (oosc["oosc_lag_1"].notna()) & (oosc["oosc_lag_1"] > 0),
        (oosc["oosc_total"] - oosc["oosc_lag_1"]) / oosc["oosc_lag_1"],
        np.nan,
    )

    # Save cleaned snapshots to reports for transparency
    basic.to_csv(REPORTS_DIR / "clean_basic_edu_share.csv", index=False)
    gender.to_csv(REPORTS_DIR / "clean_gender_edu_gap.csv", index=False)
    lays.to_csv(REPORTS_DIR / "clean_learning_adjusted_years.csv", index=False)
    oosc.to_csv(REPORTS_DIR / "clean_out_of_school_children.csv", index=False)

    return {
        "basic": basic,
        "gender": gender,
        "lays": lays,
        "oosc": oosc,
    }


if __name__ == "__main__":
    dfs = preprocess_and_engineer()
    for k, df in dfs.items():
        countries_cnt = int((df["entity_type"] == "country").sum())
        print(f"{k}: total_rows={len(df)}, country_rows={countries_cnt}")
