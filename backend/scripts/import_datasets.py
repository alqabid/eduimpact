"""Idempotent CSV ingestion pipeline for PostgreSQL with full data lineage."""
from pathlib import Path
from typing import Dict, Optional, Tuple

import pandas as pd
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import logger
from app.database.connection import SessionLocal
from app.database.models import EducationObservation, Entity, Indicator
from app.utils.entities import classify_entity, get_country_geo_metadata

INDICATOR_CATALOG = [
    ("no_formal_education_share", "Share of population with no formal education", "Education access", "percent", "basic_edu_share.csv"),
    ("formal_education_share", "Share of population with some formal education", "Education access", "percent", "basic_edu_share.csv"),
    ("ger_tertiary_female", "Combined gross enrolment ratio for tertiary education, female", "Gender", "percent", "gender_edu_gap.csv"),
    ("ger_tertiary_male", "Combined gross enrolment ratio for tertiary education, male", "Gender", "percent", "gender_edu_gap.csv"),
    ("ner_secondary_male", "Combined total net enrolment rate, secondary, male", "Gender", "percent", "gender_edu_gap.csv"),
    ("ner_secondary_female", "Combined total net enrolment rate, secondary, female", "Gender", "percent", "gender_edu_gap.csv"),
    ("ner_primary_female", "Combined total net enrolment rate, primary, female", "Gender", "percent", "gender_edu_gap.csv"),
    ("ner_primary_male", "Combined total net enrolment rate, primary, male", "Gender", "percent", "gender_edu_gap.csv"),
    ("lays", "Learning-Adjusted Years of Schooling", "Learning quality", "years", "learning_adjusted_years.csv"),
    ("oosc_male_count", "Out-of-school children and youth, male", "Education access", "count", "out_of_school_children.csv"),
    ("oosc_female_count", "Out-of-school children and youth, female", "Education access", "count", "out_of_school_children.csv"),
]

COLUMN_TO_INDICATOR: Dict[str, Tuple[str, str, Optional[str], Optional[str]]] = {
    "Share of population with no formal education, 1820-2020": ("no_formal_education_share", "basic_edu_share.csv", "total", None),
    "Share of population with some formal education, 1820-2020": ("formal_education_share", "basic_edu_share.csv", "total", None),
    "Combined gross enrolment ratio for tertiary education, female": ("ger_tertiary_female", "gender_edu_gap.csv", "female", "tertiary"),
    "Combined gross enrolment ratio for tertiary education, male": ("ger_tertiary_male", "gender_edu_gap.csv", "male", "tertiary"),
    "Combined total net enrolment rate, secondary, male": ("ner_secondary_male", "gender_edu_gap.csv", "male", "secondary"),
    "Combined total net enrolment rate, secondary, female": ("ner_secondary_female", "gender_edu_gap.csv", "female", "secondary"),
    "Combined total net enrolment rate, primary, female": ("ner_primary_female", "gender_edu_gap.csv", "female", "primary"),
    "Combined total net enrolment rate, primary, male": ("ner_primary_male", "gender_edu_gap.csv", "male", "primary"),
    "Learning-Adjusted Years of School": ("lays", "learning_adjusted_years.csv", "total", "all"),
    "Out-of-school children, adolescents and youth of primary and secondary school age, male (number)": ("oosc_male_count", "out_of_school_children.csv", "male", "primary_secondary"),
    "Out-of-school children, adolescents and youth of primary and secondary school age, female (number)": ("oosc_female_count", "out_of_school_children.csv", "female", "primary_secondary"),
}


def ensure_indicators(db: Session) -> Dict[str, Indicator]:
    existing = {ind.indicator_code: ind for ind in db.scalars(select(Indicator)).all()}
    for code, name, category, unit, source in INDICATOR_CATALOG:
        if code not in existing:
            ind = Indicator(
                indicator_code=code,
                indicator_name=name,
                category=category,
                unit=unit,
                source=source,
            )
            db.add(ind)
            db.flush()
            existing[code] = ind
    return existing


def get_or_create_entity(
    db: Session,
    cache: Dict[str, Entity],
    name: str,
    code: Optional[str],
) -> Entity:
    clean_code = code.strip().upper() if code and str(code).strip() else None
    lookup_key = clean_code or f"NAME::{name.strip().lower()}"
    if lookup_key in cache:
        return cache[lookup_key]

    entity_type = classify_entity(name, clean_code)
    iso_num, reg = get_country_geo_metadata(clean_code) if entity_type == "country" else (None, "Aggregate / Region")

    ent = Entity(
        name=name.strip(),
        code=clean_code,
        iso_numeric=iso_num,
        entity_type=entity_type,
        region=reg,
    )
    db.add(ent)
    db.flush()
    cache[lookup_key] = ent
    return ent


def ingest_csv_file(
    db: Session,
    csv_path: Path,
    indicators: Dict[str, Indicator],
    entity_cache: Dict[str, Entity],
) -> int:
    if not csv_path.is_file():
        logger.warning("Dataset not found, skipping: %s", csv_path)
        return 0

    df = pd.read_csv(csv_path).drop_duplicates(subset=["Entity", "Code", "Year"])
    inserted = 0

    for row in df.to_dict(orient="records"):
        ent_name = str(row["Entity"]).strip()
        raw_code = row.get("Code")
        ent_code = None if pd.isna(raw_code) else str(raw_code).strip()
        year_val = pd.to_numeric(row.get("Year"), errors="coerce")
        if pd.isna(year_val):
            continue
        year_int = int(year_val)

        entity = get_or_create_entity(db, entity_cache, ent_name, ent_code)

        for col_name, (ind_code, src_file, dim, lvl) in COLUMN_TO_INDICATOR.items():
            if col_name not in row:
                continue
            num_val = pd.to_numeric(row[col_name], errors="coerce")
            # Preserve missing values as None (SQL NULL) rather than 0
            clean_val = None if pd.isna(num_val) else float(num_val)
            ind = indicators[ind_code]

            existing_obs = db.scalar(
                select(EducationObservation).where(
                    EducationObservation.entity_id == entity.id,
                    EducationObservation.indicator_id == ind.id,
                    EducationObservation.year == year_int,
                    EducationObservation.dimension == dim,
                    EducationObservation.education_level == lvl,
                )
            )
            if existing_obs:
                existing_obs.value = clean_val
            else:
                db.add(
                    EducationObservation(
                        entity_id=entity.id,
                        indicator_id=ind.id,
                        year=year_int,
                        value=clean_val,
                        source_dataset=src_file,
                        dimension=dim,
                        education_level=lvl,
                    )
                )
                inserted += 1

    db.commit()
    logger.info("Ingested %d observations from %s", inserted, csv_path.name)
    return inserted


def import_all_datasets(db: Session, raw_dir: Path) -> Dict[str, int]:
    indicators = ensure_indicators(db)
    entity_cache: Dict[str, Entity] = {}
    for ent in db.scalars(select(Entity)).all():
        key = ent.code or f"NAME::{ent.name.lower()}"
        entity_cache[key] = ent

    counts: Dict[str, int] = {}
    for fname in (
        "basic_edu_share.csv",
        "gender_edu_gap.csv",
        "learning_adjusted_years.csv",
        "out_of_school_children.csv",
    ):
        counts[fname] = ingest_csv_file(db, raw_dir / fname, indicators, entity_cache)
    return counts


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Import EduImpact CSV datasets into PostgreSQL")
    parser.add_argument("--data-dir", type=Path, default=Path("./data/raw"))
    args = parser.parse_args()

    with SessionLocal() as session:
        summary = import_all_datasets(session, args.data_dir)
        print("Ingestion summary:", summary)
