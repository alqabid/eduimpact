from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import ApiMeta, ApiResponse, SustainabilityResponse

router = APIRouter(prefix="/sustainability", tags=["Sustainability Education (SDG 12.8.1)"])


@router.get("", response_model=ApiResponse[SustainabilityResponse])
def get_sustainability(
    country: Optional[str] = Query(default=None),
    year: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    rows = repo.get_observations(
        indicator_codes=[
            "sdg_12_8_1_index",
            "esd_national_policy",
            "esd_curricula",
            "esd_teacher_education",
            "esd_student_assessment",
        ],
        country_code=country,
        year=year,
        entity_type="country",
    )

    if not rows:
        return ApiResponse(
            data=SustainabilityResponse(
                datasetAvailable=False,
                availabilityMessage=(
                    "SDG 12.8.1 indicators (Education for Sustainable Development & Global Citizenship Education across "
                    "national policies, curricula, teacher education, and student assessments) require an external UNESCO "
                    "SDG 12.8.1 dataset not yet ingested into PostgreSQL."
                ),
                records=[],
            ),
            meta=ApiMeta(
                dataSourceType="UNAVAILABLE",
                disclaimer="Awaiting SDG 12.8.1 supplementary dataset.",
            ),
        )

    return ApiResponse(
        data=SustainabilityResponse(
            datasetAvailable=True,
            availabilityMessage="SDG 12.8.1 dataset available.",
            records=[
                {
                    "iso3": ent.code,
                    "countryName": ent.name,
                    "year": obs.year,
                    "indicator": ind.indicator_code,
                    "value": obs.value,
                }
                for obs, ent, ind in rows
            ],
        ),
        meta=ApiMeta(dataSourceType="REPORTED"),
    )


@router.get("/education", response_model=ApiResponse[SustainabilityResponse])
def get_sustainability_education(
    country: Optional[str] = Query(default=None),
    year: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    return get_sustainability(country=country, year=year, db=db)
