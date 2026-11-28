from typing import Any, Dict, List, Optional

from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import (
    AllocationSimulationRequest,
    AllocationSimulationResult,
    RedistributionOpportunityOut,
    ResourceInventoryOut,
    ResourcesResponse,
)


class ResourceAllocationService:
    """
    SDG 12 Sustainable Resource Allocation Engine.
    Supports verified PostgreSQL school inventories when ingested, as well as
    user-supplied scenario inputs. Never fabricates official inventory statistics.
    """

    def __init__(self, repo: EducationRepository):
        self.repo = repo

    def get_resources_overview(self, country_code: Optional[str] = None) -> ResourcesResponse:
        rows = self.repo.list_resource_inventories(country_code=country_code)

        inventories: List[ResourceInventoryOut] = []
        for inv, entity in rows:
            net = inv.usable_quantity - inv.required_quantity
            inventories.append(
                ResourceInventoryOut(
                    id=inv.school_id,
                    schoolName=inv.school_name,
                    district=inv.district or "Unspecified",
                    iso3=entity.code or "",
                    countryName=entity.name,
                    materialType=inv.resource_type,
                    gradeLevel=inv.grade_level or "All Grades",
                    availableReusableUnits=inv.usable_quantity,
                    requiredUnits=inv.required_quantity,
                    netBalance=net,
                    conditionRating=inv.condition_rating or "Good",
                    lastAudited=inv.last_audited or str(inv.year),
                )
            )

        opportunities = self._match_surplus_to_shortage(inventories)
        total_surplus = sum(i.netBalance for i in inventories if i.netBalance > 0)
        total_shortage = sum(abs(i.netBalance) for i in inventories if i.netBalance < 0)
        matched = sum(o.recommendedTransferUnits for o in opportunities)

        return ResourcesResponse(
            inventories=inventories,
            opportunities=opportunities,
            summary={
                "totalSchoolsAudited": len(inventories),
                "totalSurplusUnits": total_surplus,
                "totalShortageUnits": total_shortage,
                "potentialMatchRatePercent": round(min(100.0, (matched / total_shortage) * 100.0), 1)
                if total_shortage > 0
                else 0.0,
                "inventoryDataAvailable": len(inventories) > 0,
            },
        )

    def simulate_allocation(self, req: AllocationSimulationRequest) -> AllocationSimulationResult:
        """
        Compute redistribution matches from either user-supplied scenarioInventories
        or verified PostgreSQL inventory rows.
        """
        is_scenario = bool(req.scenarioInventories)
        if req.scenarioInventories:
            inventories = [
                ResourceInventoryOut(
                    id=str(item.get("id", f"sc-{idx}")),
                    schoolName=str(item.get("schoolName", f"School {idx + 1}")),
                    district=str(item.get("district", "Scenario District")),
                    iso3=str(item.get("iso3", "SCN")),
                    countryName=str(item.get("countryName", "Scenario")),
                    materialType=str(item.get("materialType", "Primary Textbooks")),
                    gradeLevel=str(item.get("gradeLevel", "All")),
                    availableReusableUnits=int(item.get("availableReusableUnits", 0)),
                    requiredUnits=int(item.get("requiredUnits", 0)),
                    netBalance=int(item.get("availableReusableUnits", 0)) - int(item.get("requiredUnits", 0)),
                    conditionRating=str(item.get("conditionRating", "Good")),
                    lastAudited="Scenario Input",
                )
                for idx, item in enumerate(req.scenarioInventories)
            ]
        else:
            inventories = self.get_resources_overview().inventories

        if req.materialType != "ALL":
            inventories = [i for i in inventories if i.materialType == req.materialType]

        transfers = self._match_surplus_to_shortage(inventories, max_distance_km=req.maxDistanceKm)
        total_units = sum(t.recommendedTransferUnits for t in transfers)
        total_savings = sum(t.estimatedCostSavingsUsd for t in transfers)
        total_paper_kg = sum(t.estimatedPaperWasteSavedKg for t in transfers)
        total_shortage = sum(abs(i.netBalance) for i in inventories if i.netBalance < 0)

        return AllocationSimulationResult(
            totalUnitsRedistributed=total_units,
            shortageReductionPercent=round(min(100.0, (total_units / total_shortage) * 100.0), 1)
            if total_shortage > 0
            else 0.0,
            estimatedCostSavingsUsd=round(total_savings, 2),
            estimatedCo2AvoidedKg=round(total_paper_kg * 1.85, 2),
            estimatedPaperWasteSavedKg=round(total_paper_kg, 2),
            transfers=transfers,
            isSimulatedDemo=is_scenario or len(inventories) == 0,
        )

    @staticmethod
    def _match_surplus_to_shortage(
        inventories: List[ResourceInventoryOut],
        max_distance_km: int = 500,
    ) -> List[RedistributionOpportunityOut]:
        surpluses = [
            {"item": i, "remaining": i.netBalance}
            for i in inventories
            if i.netBalance > 0
        ]
        shortages = [
            {"item": i, "needed": abs(i.netBalance)}
            for i in inventories
            if i.netBalance < 0
        ]

        opportunities: List[RedistributionOpportunityOut] = []
        opp_idx = 1

        for s in surpluses:
            src: ResourceInventoryOut = s["item"]
            for t in shortages:
                tgt: ResourceInventoryOut = t["item"]
                if s["remaining"] <= 0 or t["needed"] <= 0:
                    continue
                if src.materialType != tgt.materialType:
                    continue
                # Deterministic distance proxy when coordinates are unavailable
                est_dist = 120 if src.district == tgt.district else 380
                if est_dist > max_distance_km:
                    continue

                transfer = min(s["remaining"], t["needed"])
                s["remaining"] -= transfer
                t["needed"] -= transfer

                opportunities.append(
                    RedistributionOpportunityOut(
                        id=f"opp-{opp_idx}",
                        sourceSchoolId=src.id,
                        sourceSchoolName=f"{src.schoolName} (Surplus: {src.netBalance})",
                        targetSchoolId=tgt.id,
                        targetSchoolName=f"{tgt.schoolName} (Shortage: {abs(tgt.netBalance)})",
                        materialType=src.materialType,
                        recommendedTransferUnits=transfer,
                        estimatedCostSavingsUsd=round(transfer * 8.0, 2),
                        estimatedPaperWasteSavedKg=round(transfer * 0.45, 2),
                        distanceKm=est_dist,
                    )
                )
                opp_idx += 1

        return opportunities
