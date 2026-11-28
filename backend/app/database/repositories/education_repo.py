from typing import Dict, List, Optional, Sequence, Tuple

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database.models import EducationObservation, Entity, Indicator, ResourceInventory


class EducationRepository:
    """Data-access layer for entities, indicators, observations, and inventories."""

    def __init__(self, db: Session):
        self.db = db

    def list_entities(
        self,
        entity_type: Optional[str] = "country",
        code: Optional[str] = None,
    ) -> List[Entity]:
        stmt = select(Entity).order_by(Entity.name.asc())
        if entity_type and entity_type != "all":
            stmt = stmt.where(Entity.entity_type == entity_type)
        if code and code.upper() != "ALL":
            stmt = stmt.where(Entity.code == code.upper())
        return list(self.db.scalars(stmt).all())

    def get_available_years_by_entity(self) -> Dict[int, List[int]]:
        stmt = (
            select(EducationObservation.entity_id, EducationObservation.year)
            .where(EducationObservation.value.is_not(None))
            .distinct()
            .order_by(EducationObservation.entity_id.asc(), EducationObservation.year.asc())
        )
        years_map: Dict[int, List[int]] = {}
        for ent_id, yr in self.db.execute(stmt).all():
            years_map.setdefault(int(ent_id), []).append(int(yr))
        return years_map

    def get_entity_by_code(self, code: str) -> Optional[Entity]:
        stmt = select(Entity).where(Entity.code == code.upper())
        return self.db.scalar(stmt)

    def get_available_years_for_entity(self, entity_id: int) -> List[int]:
        stmt = (
            select(EducationObservation.year)
            .where(
                EducationObservation.entity_id == entity_id,
                EducationObservation.value.is_not(None),
            )
            .distinct()
            .order_by(EducationObservation.year.asc())
        )
        return list(self.db.scalars(stmt).all())

    def get_available_years_by_entity(self) -> Dict[int, List[int]]:
        stmt = (
            select(EducationObservation.entity_id, EducationObservation.year)
            .where(EducationObservation.value.is_not(None))
            .distinct()
            .order_by(EducationObservation.entity_id.asc(), EducationObservation.year.asc())
        )
        years_map: Dict[int, List[int]] = {}
        for ent_id, yr in self.db.execute(stmt).all():
            years_map.setdefault(int(ent_id), []).append(int(yr))
        return years_map

    def list_indicators(self, category: Optional[str] = None) -> List[Indicator]:
        stmt = select(Indicator).order_by(Indicator.category.asc(), Indicator.indicator_code.asc())
        if category:
            stmt = stmt.where(Indicator.category == category)
        return list(self.db.scalars(stmt).all())

    def get_available_years_by_entity(self) -> Dict[int, List[int]]:
        stmt = (
            select(EducationObservation.entity_id, EducationObservation.year)
            .where(EducationObservation.value.is_not(None))
            .distinct()
            .order_by(EducationObservation.entity_id.asc(), EducationObservation.year.asc())
        )
        years_map: Dict[int, List[int]] = {}
        for ent_id, yr in self.db.execute(stmt).all():
            years_map.setdefault(int(ent_id), []).append(int(yr))
        return years_map

    def get_observations(
        self,
        indicator_codes: Sequence[str],
        country_code: Optional[str] = None,
        year: Optional[int] = None,
        entity_type: Optional[str] = "country",
    ) -> List[Tuple[EducationObservation, Entity, Indicator]]:
        stmt = (
            select(EducationObservation, Entity, Indicator)
            .join(Entity, EducationObservation.entity_id == Entity.id)
            .join(Indicator, EducationObservation.indicator_id == Indicator.id)
            .where(Indicator.indicator_code.in_(list(indicator_codes)))
        )
        if entity_type and entity_type != "all":
            stmt = stmt.where(Entity.entity_type == entity_type)
        if country_code and country_code.upper() != "ALL":
            stmt = stmt.where(Entity.code == country_code.upper())
        if year is not None:
            stmt = stmt.where(EducationObservation.year == year)
        stmt = stmt.order_by(Entity.name.asc(), EducationObservation.year.asc())
        return list(self.db.execute(stmt).all())

    def get_latest_observation_year(self, indicator_codes: Sequence[str]) -> Optional[int]:
        stmt = (
            select(func.max(EducationObservation.year))
            .join(Indicator, EducationObservation.indicator_id == Indicator.id)
            .where(
                Indicator.indicator_code.in_(list(indicator_codes)),
                EducationObservation.value.is_not(None),
            )
        )
        return self.db.scalar(stmt)

    def get_coverage_summary(self) -> Dict[str, int]:
        entities_count = self.db.scalar(select(func.count(Entity.id))) or 0
        countries_count = (
            self.db.scalar(select(func.count(Entity.id)).where(Entity.entity_type == "country"))
            or 0
        )
        aggregates_count = (
            self.db.scalar(select(func.count(Entity.id)).where(Entity.entity_type != "country"))
            or 0
        )
        indicators_count = self.db.scalar(select(func.count(Indicator.id))) or 0
        observations_count = self.db.scalar(select(func.count(EducationObservation.id))) or 0
        non_null_obs = (
            self.db.scalar(
                select(func.count(EducationObservation.id)).where(
                    EducationObservation.value.is_not(None)
                )
            )
            or 0
        )
        return {
            "entitiesTotal": entities_count,
            "countries": countries_count,
            "regionsAndAggregates": aggregates_count,
            "indicators": indicators_count,
            "observationsTotal": observations_count,
            "nonNullObservations": non_null_obs,
        }

    def list_resource_inventories(self, country_code: Optional[str] = None) -> List[Tuple[ResourceInventory, Entity]]:
        stmt = (
            select(ResourceInventory, Entity)
            .join(Entity, ResourceInventory.entity_id == Entity.id)
            .order_by(Entity.name.asc(), ResourceInventory.school_name.asc())
        )
        if country_code and country_code.upper() != "ALL":
            stmt = stmt.where(Entity.code == country_code.upper())
        return list(self.db.execute(stmt).all())
