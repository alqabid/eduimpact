from .access import AccessAnalyticsService, compute_oosc_rate, compute_total_oosc
from .gender import GenderAnalyticsService, compute_gender_gap, compute_gpi, interpret_gpi
from .learning import LearningAnalyticsService
from .trends import calculate_historical_changes
from .vulnerability import compute_vulnerability_score, rank_vulnerability

__all__ = [
    "AccessAnalyticsService",
    "GenderAnalyticsService",
    "LearningAnalyticsService",
    "compute_total_oosc",
    "compute_oosc_rate",
    "compute_gender_gap",
    "compute_gpi",
    "interpret_gpi",
    "calculate_historical_changes",
    "compute_vulnerability_score",
    "rank_vulnerability",
]
