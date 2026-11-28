import os
from typing import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

# Ensure tests never depend on a live local PostgreSQL instance
os.environ.setdefault("DATABASE_URL", "sqlite:///:memory:")

from app.database.connection import Base, get_db  # noqa: E402
from app.database.models import EducationObservation, Entity, Indicator  # noqa: E402
from app.main import create_app  # noqa: E402


@pytest.fixture()
def db_session() -> Generator[Session, None, None]:
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def seeded_db(db_session: Session) -> Session:
    """Seed synthetic test fixtures (clearly labelled test data, not real stats)."""
    ken = Entity(name="Kenya", code="KEN", iso_numeric="404", entity_type="country", region="Sub-Saharan Africa")
    nga = Entity(name="Nigeria", code="NGA", iso_numeric="566", entity_type="country", region="Sub-Saharan Africa")
    wld = Entity(name="World", code="OWID_WRL", iso_numeric=None, entity_type="aggregate", region="Aggregate / Region")
    db_session.add_all([ken, nga, wld])
    db_session.flush()

    indicators = {
        "oosc_male_count": Indicator(indicator_code="oosc_male_count", indicator_name="OOSC Male", category="Education access", unit="count", source="test"),
        "oosc_female_count": Indicator(indicator_code="oosc_female_count", indicator_name="OOSC Female", category="Education access", unit="count", source="test"),
        "formal_education_share": Indicator(indicator_code="formal_education_share", indicator_name="Formal Share", category="Education access", unit="percent", source="test"),
        "ner_primary_female": Indicator(indicator_code="ner_primary_female", indicator_name="Primary NER F", category="Gender", unit="percent", source="test"),
        "ner_primary_male": Indicator(indicator_code="ner_primary_male", indicator_name="Primary NER M", category="Gender", unit="percent", source="test"),
        "ner_secondary_female": Indicator(indicator_code="ner_secondary_female", indicator_name="Sec NER F", category="Gender", unit="percent", source="test"),
        "ner_secondary_male": Indicator(indicator_code="ner_secondary_male", indicator_name="Sec NER M", category="Gender", unit="percent", source="test"),
        "ger_tertiary_female": Indicator(indicator_code="ger_tertiary_female", indicator_name="Tert GER F", category="Gender", unit="percent", source="test"),
        "ger_tertiary_male": Indicator(indicator_code="ger_tertiary_male", indicator_name="Tert GER M", category="Gender", unit="percent", source="test"),
        "lays": Indicator(indicator_code="lays", indicator_name="LAYS", category="Learning quality", unit="years", source="test"),
    }
    db_session.add_all(indicators.values())
    db_session.flush()

    obs = [
        # Kenya 2018-2020 synthetic test observations
        EducationObservation(entity_id=ken.id, indicator_id=indicators["oosc_male_count"].id, year=2018, value=450000, source_dataset="test", dimension="male", education_level="primary_secondary"),
        EducationObservation(entity_id=ken.id, indicator_id=indicators["oosc_female_count"].id, year=2018, value=470000, source_dataset="test", dimension="female", education_level="primary_secondary"),
        EducationObservation(entity_id=ken.id, indicator_id=indicators["oosc_male_count"].id, year=2019, value=430000, source_dataset="test", dimension="male", education_level="primary_secondary"),
        EducationObservation(entity_id=ken.id, indicator_id=indicators["oosc_female_count"].id, year=2019, value=450000, source_dataset="test", dimension="female", education_level="primary_secondary"),
        EducationObservation(entity_id=ken.id, indicator_id=indicators["oosc_male_count"].id, year=2020, value=410000, source_dataset="test", dimension="male", education_level="primary_secondary"),
        EducationObservation(entity_id=ken.id, indicator_id=indicators["oosc_female_count"].id, year=2020, value=430000, source_dataset="test", dimension="female", education_level="primary_secondary"),
        EducationObservation(entity_id=ken.id, indicator_id=indicators["formal_education_share"].id, year=2020, value=89.0, source_dataset="test", dimension="total", education_level=None),
        EducationObservation(entity_id=ken.id, indicator_id=indicators["ner_primary_female"].id, year=2020, value=88.0, source_dataset="test", dimension="female", education_level="primary"),
        EducationObservation(entity_id=ken.id, indicator_id=indicators["ner_primary_male"].id, year=2020, value=87.0, source_dataset="test", dimension="male", education_level="primary"),
        EducationObservation(entity_id=ken.id, indicator_id=indicators["lays"].id, year=2020, value=8.5, source_dataset="test", dimension="total", education_level="all"),
        # Nigeria 2020 synthetic test observations (triggers recommendations)
        EducationObservation(entity_id=nga.id, indicator_id=indicators["oosc_male_count"].id, year=2020, value=2000000, source_dataset="test", dimension="male", education_level="primary_secondary"),
        EducationObservation(entity_id=nga.id, indicator_id=indicators["oosc_female_count"].id, year=2020, value=2500000, source_dataset="test", dimension="female", education_level="primary_secondary"),
        EducationObservation(entity_id=nga.id, indicator_id=indicators["formal_education_share"].id, year=2020, value=68.0, source_dataset="test", dimension="total", education_level=None),
        EducationObservation(entity_id=nga.id, indicator_id=indicators["ner_secondary_female"].id, year=2020, value=40.0, source_dataset="test", dimension="female", education_level="secondary"),
        EducationObservation(entity_id=nga.id, indicator_id=indicators["ner_secondary_male"].id, year=2020, value=50.0, source_dataset="test", dimension="male", education_level="secondary"),
        EducationObservation(entity_id=nga.id, indicator_id=indicators["lays"].id, year=2020, value=4.8, source_dataset="test", dimension="total", education_level="all"),
    ]
    db_session.add_all(obs)
    db_session.commit()
    return db_session


@pytest.fixture()
def client(seeded_db: Session) -> Generator[TestClient, None, None]:
    app = create_app()

    def override_get_db():
        yield seeded_db

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
