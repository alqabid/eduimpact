from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.models import EducationObservation, Entity
from app.utils.entities import classify_entity
from scripts.import_datasets import import_all_datasets
from scripts.validate_datasets import validate_directory


def test_entity_classification():
    assert classify_entity("Kenya", "KEN") == "country"
    assert classify_entity("World", "OWID_WRL") == "aggregate"
    assert classify_entity("Sub-Saharan Africa", None) == "region"
    assert classify_entity("High-income countries", "OWID_HIC") == "region"


def test_csv_validation_and_import_preserves_nulls(tmp_path: Path, db_session: Session):
    raw_dir = tmp_path / "raw"
    raw_dir.mkdir()

    (raw_dir / "basic_edu_share.csv").write_text(
        'Entity,Code,Year,"Share of population with no formal education, 1820-2020","Share of population with some formal education, 1820-2020"\n'
        "Ghana,GHA,2020,12.5,87.5\n"
        "World,OWID_WRL,2020,14.0,86.0\n",
        encoding="utf-8",
    )
    (raw_dir / "gender_edu_gap.csv").write_text(
        'Entity,Code,Year,"Combined gross enrolment ratio for tertiary education, female","Combined gross enrolment ratio for tertiary education, male","Combined total net enrolment rate, secondary, male","Combined total net enrolment rate, secondary, female","Combined total net enrolment rate, primary, female","Combined total net enrolment rate, primary, male"\n'
        "Ghana,GHA,2020,,,65.0,66.0,88.0,87.0\n",
        encoding="utf-8",
    )
    (raw_dir / "learning_adjusted_years.csv").write_text(
        "Entity,Code,Year,Learning-Adjusted Years of School\n"
        "Ghana,GHA,2020,6.0\n",
        encoding="utf-8",
    )
    (raw_dir / "out_of_school_children.csv").write_text(
        'Entity,Code,Year,"Out-of-school children, adolescents and youth of primary and secondary school age, male (number)","Out-of-school children, adolescents and youth of primary and secondary school age, female (number)"\n'
        "Ghana,GHA,2020,250000,\n",
        encoding="utf-8",
    )

    reports = validate_directory(raw_dir)
    assert all(r.is_valid for r in reports)

    counts = import_all_datasets(db_session, raw_dir)
    assert counts["basic_edu_share.csv"] == 4
    assert counts["learning_adjusted_years.csv"] == 1

    world_ent = db_session.scalar(select(Entity).where(Entity.code == "OWID_WRL"))
    assert world_ent is not None
    assert world_ent.entity_type == "aggregate"

    # Missing female OOSC count must remain SQL NULL, never 0
    oosc_female = db_session.scalar(
        select(EducationObservation).where(
            EducationObservation.source_dataset == "out_of_school_children.csv",
            EducationObservation.dimension == "female",
        )
    )
    assert oosc_female is not None
    assert oosc_female.value is None


def test_skip_loaded_resumes_partial_ingestion(tmp_path: Path, db_session: Session):
    raw_dir = tmp_path / "raw"
    raw_dir.mkdir()
    (raw_dir / "basic_edu_share.csv").write_text(
        'Entity,Code,Year,"Share of population with no formal education, 1820-2020","Share of population with some formal education, 1820-2020"\n'
        "Ghana,GHA,2020,12.5,87.5\n",
        encoding="utf-8",
    )
    (raw_dir / "learning_adjusted_years.csv").write_text(
        "Entity,Code,Year,Learning-Adjusted Years of School\nGhana,GHA,2020,6.0\n",
        encoding="utf-8",
    )

    # Simulate an interrupted run: only basic_edu_share.csv was loaded previously.
    first = import_all_datasets(db_session, raw_dir, skip_loaded=True)
    assert first["basic_edu_share.csv"] == 2
    assert first["learning_adjusted_years.csv"] == 1

    second = import_all_datasets(db_session, raw_dir, skip_loaded=True)
    assert second["basic_edu_share.csv"] == 0
    assert second["learning_adjusted_years.csv"] == 0


def test_ndgain_ingestion_attaches_only_to_existing_countries(tmp_path: Path, db_session: Session):
    raw_dir = tmp_path / "raw"
    raw_dir.mkdir()
    (raw_dir / "basic_edu_share.csv").write_text(
        'Entity,Code,Year,"Share of population with no formal education, 1820-2020","Share of population with some formal education, 1820-2020"\n'
        "Ghana,GHA,2020,12.5,87.5\n",
        encoding="utf-8",
    )
    (raw_dir / "ndgain_vulnerability.csv").write_text(
        '"ISO3","Name","2020","2021"\n'
        '"GHA","Ghana",0.451,0.449\n'
        '"ZZZ","NoEduCountry",0.500,0.500\n',
        encoding="utf-8",
    )
    (raw_dir / "ndgain_readiness.csv").write_text(
        '"ISO3","Name","2020","2021"\n'
        '"GHA","Ghana",0.382,0.385\n',
        encoding="utf-8",
    )

    counts = import_all_datasets(db_session, raw_dir)
    assert counts["ndgain_vulnerability.csv"] == 2
    assert counts["ndgain_readiness.csv"] == 2
    assert db_session.scalar(select(Entity).where(Entity.code == "ZZZ")) is None
