from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import (
    AllocationSimulationRequest,
    AllocationSimulationResult,
    ApiMeta,
    ApiResponse,
    ResourcesResponse,
)
from app.services.resource_allocation import ResourceAllocationService

router = APIRouter(prefix="/resources", tags=["SDG 12 Resource Allocation"])


@router.get("", response_model=ApiResponse[ResourcesResponse])
def get_resources(
    country: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    res = ResourceAllocationService(repo).get_resources_overview(country_code=country)
    has_data = bool(res.summary.get("inventoryDataAvailable"))
    return ApiResponse(
        data=res,
        meta=ApiMeta(
            dataSourceType="REPORTED" if has_data else "UNAVAILABLE",
            disclaimer=(
                "Verified school resource inventory records."
                if has_data
                else "No school-level textbook inventory records ingested yet. Initial four datasets do not contain inventory data."
            ),
        ),
    )


@router.get("/inventory", response_model=ApiResponse[ResourcesResponse])
def get_resources_inventory(
    country: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    return get_resources(country=country, db=db)


@router.post("/allocation", response_model=ApiResponse[AllocationSimulationResult])
def simulate_resource_allocation(
    req: AllocationSimulationRequest,
    db: Session = Depends(get_db),
):
    repo = EducationRepository(db)
    res = ResourceAllocationService(repo).simulate_allocation(req)
    return ApiResponse(
        data=res,
        meta=ApiMeta(
            dataSourceType="SIMULATED_DEMO" if res.isSimulatedDemo else "REPORTED",
            disclaimer="Scenario simulation result distinguishing user-supplied parameters from verified official inventory.",
        ),
    )
