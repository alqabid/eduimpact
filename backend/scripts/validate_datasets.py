"""Validate the 4 EduImpact CSV datasets for schema, types, duplicates, and entity types."""
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List

import pandas as pd

from app.utils.entities import classify_entity

EXPECTED_SCHEMAS: Dict[str, List[str]] = {
    "basic_edu_share.csv": [
        "Entity",
        "Code",
        "Year",
        "Share of population with no formal education, 1820-2020",
        "Share of population with some formal education, 1820-2020",
    ],
    "gender_edu_gap.csv": [
        "Entity",
        "Code",
        "Year",
        "Combined gross enrolment ratio for tertiary education, female",
        "Combined gross enrolment ratio for tertiary education, male",
        "Combined total net enrolment rate, secondary, male",
        "Combined total net enrolment rate, secondary, female",
        "Combined total net enrolment rate, primary, female",
        "Combined total net enrolment rate, primary, male",
    ],
    "learning_adjusted_years.csv": [
        "Entity",
        "Code",
        "Year",
        "Learning-Adjusted Years of School",
    ],
    "out_of_school_children.csv": [
        "Entity",
        "Code",
        "Year",
        "Out-of-school children, adolescents and youth of primary and secondary school age, male (number)",
        "Out-of-school children, adolescents and youth of primary and secondary school age, female (number)",
    ],
}


@dataclass
class ValidationReport:
    filename: str
    exists: bool
    row_count: int
    missing_columns: List[str]
    duplicate_rows: int
    invalid_years: int
    null_value_counts: Dict[str, int]
    entity_breakdown: Dict[str, int]

    @property
    def is_valid(self) -> bool:
        return self.exists and len(self.missing_columns) == 0


def validate_csv(file_path: Path, expected_cols: List[str]) -> ValidationReport:
    if not file_path.is_file():
        return ValidationReport(
            filename=file_path.name,
            exists=False,
            row_count=0,
            missing_columns=expected_cols,
            duplicate_rows=0,
            invalid_years=0,
            null_value_counts={},
            entity_breakdown={},
        )

    df = pd.read_csv(file_path)
    missing_cols = [c for c in expected_cols if c not in df.columns]
    if missing_cols:
        return ValidationReport(
            filename=file_path.name,
            exists=True,
            row_count=len(df),
            missing_columns=missing_cols,
            duplicate_rows=0,
            invalid_years=0,
            null_value_counts={},
            entity_breakdown={},
        )

    years = pd.to_numeric(df["Year"], errors="coerce")
    invalid_years = int(((years.isna()) | (years < 1800) | (years > 2100)).sum())
    dup_rows = int(df.duplicated(subset=["Entity", "Code", "Year"]).sum())

    null_counts = {
        col: int(pd.to_numeric(df[col], errors="coerce").isna().sum())
        for col in expected_cols[3:]
    }

    entity_types = {"country": 0, "region": 0, "aggregate": 0}
    for ent_name, ent_code in df[["Entity", "Code"]].drop_duplicates().itertuples(index=False):
        code_str = None if pd.isna(ent_code) else str(ent_code)
        etype = classify_entity(str(ent_name), code_str)
        entity_types[etype] = entity_types.get(etype, 0) + 1

    return ValidationReport(
        filename=file_path.name,
        exists=True,
        row_count=len(df),
        missing_columns=[],
        duplicate_rows=dup_rows,
        invalid_years=invalid_years,
        null_value_counts=null_counts,
        entity_breakdown=entity_types,
    )


def validate_directory(raw_dir: Path) -> List[ValidationReport]:
    return [validate_csv(raw_dir / fname, cols) for fname, cols in EXPECTED_SCHEMAS.items()]


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Validate EduImpact CSV datasets")
    parser.add_argument("--data-dir", type=Path, default=Path("./data/raw"))
    args = parser.parse_args()

    for report in validate_directory(args.data_dir):
        print(f"\n=== {report.filename} ===")
        print(f"Exists: {report.exists} | Valid Schema: {report.is_valid} | Rows: {report.row_count}")
        if report.missing_columns:
            print(f"Missing columns: {report.missing_columns}")
        else:
            print(f"Duplicate (Entity, Code, Year): {report.duplicate_rows}")
            print(f"Invalid years: {report.invalid_years}")
            print(f"Null indicator counts: {report.null_value_counts}")
            print(f"Entity breakdown: {report.entity_breakdown}")
