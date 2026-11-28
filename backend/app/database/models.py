from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy import (
    JSON,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Entity(Base):
    __tablename__ = "entities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False, index=True)
    code: Mapped[Optional[str]] = mapped_column(String(16), unique=True, nullable=True, index=True)
    iso_numeric: Mapped[Optional[str]] = mapped_column(String(8), nullable=True)
    entity_type: Mapped[str] = mapped_column(
        String(32), nullable=False, default="country", index=True
    )  # country | region | aggregate
    region: Mapped[Optional[str]] = mapped_column(String(80), nullable=True, index=True)
    income_group: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)

    observations: Mapped[List["EducationObservation"]] = relationship(
        back_populates="entity", cascade="all, delete-orphan"
    )
    inventories: Mapped[List["ResourceInventory"]] = relationship(
        back_populates="entity", cascade="all, delete-orphan"
    )
    predictions: Mapped[List["PredictionRecord"]] = relationship(
        back_populates="entity", cascade="all, delete-orphan"
    )
    recommendations: Mapped[List["RecommendationRecord"]] = relationship(
        back_populates="entity", cascade="all, delete-orphan"
    )


class Indicator(Base):
    __tablename__ = "indicators"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    indicator_code: Mapped[str] = mapped_column(String(96), unique=True, nullable=False, index=True)
    indicator_name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    unit: Mapped[str] = mapped_column(String(32), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    source: Mapped[str] = mapped_column(String(128), nullable=False)

    observations: Mapped[List["EducationObservation"]] = relationship(
        back_populates="indicator", cascade="all, delete-orphan"
    )


class EducationObservation(Base):
    __tablename__ = "education_observations"
    __table_args__ = (
        UniqueConstraint(
            "entity_id",
            "indicator_id",
            "year",
            "dimension",
            "education_level",
            name="uq_obs_entity_ind_year_dim_lvl",
        ),
        Index("ix_obs_entity_year", "entity_id", "year"),
        Index("ix_obs_indicator_year", "indicator_id", "year"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    entity_id: Mapped[int] = mapped_column(ForeignKey("entities.id", ondelete="CASCADE"), nullable=False)
    indicator_id: Mapped[int] = mapped_column(ForeignKey("indicators.id", ondelete="CASCADE"), nullable=False)
    year: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    source_dataset: Mapped[str] = mapped_column(String(96), nullable=False)
    dimension: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    education_level: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)

    entity: Mapped["Entity"] = relationship(back_populates="observations")
    indicator: Mapped["Indicator"] = relationship(back_populates="observations")


class ResourceInventory(Base):
    __tablename__ = "resource_inventory"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    entity_id: Mapped[int] = mapped_column(ForeignKey("entities.id", ondelete="CASCADE"), nullable=False, index=True)
    school_id: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    school_name: Mapped[str] = mapped_column(String(160), nullable=False)
    district: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    year: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    resource_type: Mapped[str] = mapped_column(String(96), nullable=False)
    grade_level: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    total_quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    usable_quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    damaged_quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    reused_quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    required_quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    condition_rating: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    last_audited: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)

    entity: Mapped["Entity"] = relationship(back_populates="inventories")


class PredictionRecord(Base):
    __tablename__ = "predictions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    entity_id: Mapped[int] = mapped_column(ForeignKey("entities.id", ondelete="CASCADE"), nullable=False, index=True)
    model_name: Mapped[str] = mapped_column(String(128), nullable=False)
    model_version: Mapped[str] = mapped_column(String(32), nullable=False)
    target_indicator: Mapped[str] = mapped_column(String(128), nullable=False)
    prediction_year: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    predicted_value: Mapped[float] = mapped_column(Float, nullable=False)
    lower_bound: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    upper_bound: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )
    model_metadata: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)

    entity: Mapped["Entity"] = relationship(back_populates="predictions")


class RecommendationRecord(Base):
    __tablename__ = "recommendations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    entity_id: Mapped[int] = mapped_column(ForeignKey("entities.id", ondelete="CASCADE"), nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    finding: Mapped[str] = mapped_column(Text, nullable=False)
    recommendation: Mapped[str] = mapped_column(Text, nullable=False)
    priority: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    supporting_indicators: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)
    methodology_version: Mapped[str] = mapped_column(String(32), nullable=False, default="1.0.0")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )

    entity: Mapped["Entity"] = relationship(back_populates="recommendations")
