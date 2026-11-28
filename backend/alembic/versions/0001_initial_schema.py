"""Initial EduImpact schema

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-11-28
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "entities",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("name", sa.String(length=160), nullable=False),
        sa.Column("code", sa.String(length=16), nullable=True),
        sa.Column("iso_numeric", sa.String(length=8), nullable=True),
        sa.Column("entity_type", sa.String(length=32), nullable=False),
        sa.Column("region", sa.String(length=80), nullable=True),
        sa.Column("income_group", sa.String(length=64), nullable=True),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("code"),
    )
    op.create_index("ix_entities_code", "entities", ["code"], unique=False)
    op.create_index("ix_entities_entity_type", "entities", ["entity_type"], unique=False)
    op.create_index("ix_entities_name", "entities", ["name"], unique=False)
    op.create_index("ix_entities_region", "entities", ["region"], unique=False)

    op.create_table(
        "indicators",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("indicator_code", sa.String(length=96), nullable=False),
        sa.Column("indicator_name", sa.String(length=255), nullable=False),
        sa.Column("category", sa.String(length=64), nullable=False),
        sa.Column("unit", sa.String(length=32), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("source", sa.String(length=128), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("indicator_code"),
    )
    op.create_index("ix_indicators_category", "indicators", ["category"], unique=False)
    op.create_index("ix_indicators_indicator_code", "indicators", ["indicator_code"], unique=False)

    op.create_table(
        "education_observations",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("entity_id", sa.Integer(), nullable=False),
        sa.Column("indicator_id", sa.Integer(), nullable=False),
        sa.Column("year", sa.Integer(), nullable=False),
        sa.Column("value", sa.Float(), nullable=True),
        sa.Column("source_dataset", sa.String(length=96), nullable=False),
        sa.Column("dimension", sa.String(length=64), nullable=True),
        sa.Column("education_level", sa.String(length=64), nullable=True),
        sa.ForeignKeyConstraint(["entity_id"], ["entities.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["indicator_id"], ["indicators.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "entity_id", "indicator_id", "year", "dimension", "education_level",
            name="uq_obs_entity_ind_year_dim_lvl",
        ),
    )
    op.create_index("ix_obs_entity_year", "education_observations", ["entity_id", "year"], unique=False)
    op.create_index("ix_obs_indicator_year", "education_observations", ["indicator_id", "year"], unique=False)
    op.create_index("ix_education_observations_year", "education_observations", ["year"], unique=False)

    op.create_table(
        "resource_inventory",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("entity_id", sa.Integer(), nullable=False),
        sa.Column("school_id", sa.String(length=64), nullable=False),
        sa.Column("school_name", sa.String(length=160), nullable=False),
        sa.Column("district", sa.String(length=120), nullable=True),
        sa.Column("year", sa.Integer(), nullable=False),
        sa.Column("resource_type", sa.String(length=96), nullable=False),
        sa.Column("grade_level", sa.String(length=64), nullable=True),
        sa.Column("total_quantity", sa.Integer(), nullable=False),
        sa.Column("usable_quantity", sa.Integer(), nullable=False),
        sa.Column("damaged_quantity", sa.Integer(), nullable=False),
        sa.Column("reused_quantity", sa.Integer(), nullable=False),
        sa.Column("required_quantity", sa.Integer(), nullable=False),
        sa.Column("condition_rating", sa.String(length=32), nullable=True),
        sa.Column("last_audited", sa.String(length=32), nullable=True),
        sa.ForeignKeyConstraint(["entity_id"], ["entities.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_resource_inventory_entity_id", "resource_inventory", ["entity_id"], unique=False)
    op.create_index("ix_resource_inventory_school_id", "resource_inventory", ["school_id"], unique=False)
    op.create_index("ix_resource_inventory_year", "resource_inventory", ["year"], unique=False)

    op.create_table(
        "predictions",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("entity_id", sa.Integer(), nullable=False),
        sa.Column("model_name", sa.String(length=128), nullable=False),
        sa.Column("model_version", sa.String(length=32), nullable=False),
        sa.Column("target_indicator", sa.String(length=128), nullable=False),
        sa.Column("prediction_year", sa.Integer(), nullable=False),
        sa.Column("predicted_value", sa.Float(), nullable=False),
        sa.Column("lower_bound", sa.Float(), nullable=True),
        sa.Column("upper_bound", sa.Float(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("model_metadata", sa.JSON(), nullable=True),
        sa.ForeignKeyConstraint(["entity_id"], ["entities.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_predictions_entity_id", "predictions", ["entity_id"], unique=False)
    op.create_index("ix_predictions_prediction_year", "predictions", ["prediction_year"], unique=False)

    op.create_table(
        "recommendations",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("entity_id", sa.Integer(), nullable=False),
        sa.Column("category", sa.String(length=64), nullable=False),
        sa.Column("finding", sa.Text(), nullable=False),
        sa.Column("recommendation", sa.Text(), nullable=False),
        sa.Column("priority", sa.String(length=32), nullable=False),
        sa.Column("supporting_indicators", sa.JSON(), nullable=True),
        sa.Column("methodology_version", sa.String(length=32), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["entity_id"], ["entities.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_recommendations_category", "recommendations", ["category"], unique=False)
    op.create_index("ix_recommendations_entity_id", "recommendations", ["entity_id"], unique=False)
    op.create_index("ix_recommendations_priority", "recommendations", ["priority"], unique=False)


def downgrade() -> None:
    op.drop_table("recommendations")
    op.drop_table("predictions")
    op.drop_table("resource_inventory")
    op.drop_table("education_observations")
    op.drop_table("indicators")
    op.drop_table("entities")
