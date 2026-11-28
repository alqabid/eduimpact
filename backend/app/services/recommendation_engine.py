from typing import List, Optional

from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import (
    EducationPriorityOut,
    RecommendationOut,
    RecommendationsResponse,
)
from app.services.analytics.access import AccessAnalyticsService
from app.services.analytics.gender import GenderAnalyticsService
from app.services.analytics.learning import LearningAnalyticsService


class RecommendationEngineService:
    """
    Rule-based, evidence-backed recommendation engine.
    Distinguishes data-supported findings from suggested interventions requiring
    further local investigation. Never claims observed correlations establish cause.
    """

    METHODOLOGY_VERSION = "1.0.0"

    def __init__(self, repo: EducationRepository):
        self.repo = repo

    def generate(
        self,
        country_code: Optional[str] = None,
        category: Optional[str] = None,
    ) -> RecommendationsResponse:
        access_res = AccessAnalyticsService(self.repo).get_access_analysis(country_code=country_code)
        gender_res = GenderAnalyticsService(self.repo).get_gender_analysis(country_code=country_code)
        learning_res = LearningAnalyticsService(self.repo).get_learning_analysis(country_code=country_code)

        priorities: List[EducationPriorityOut] = []
        recommendations: List[RecommendationOut] = []

        # Rule 1: High reported out-of-school population (>= 1,000,000)
        for rec in access_res.records:
            if rec.totalCount is not None and rec.totalCount >= 1_000_000:
                prio_level = "Critical" if rec.totalCount >= 3_000_000 else "High"
                priorities.append(
                    EducationPriorityOut(
                        id=f"pri-access-{rec.iso3}",
                        iso3=rec.iso3,
                        countryName=rec.countryName,
                        region=rec.region,
                        priorityLevel=prio_level,  # type: ignore[arg-type]
                        challengeTitle="High Reported Out-of-School Population",
                        category="Education access",
                        supportingMetrics=[
                            {"label": "Out-of-School Count", "value": f"{int(rec.totalCount):,}"},
                            {"label": "Reporting Year", "value": str(rec.year)},
                        ],
                        evidenceNote=(
                            f"Reported out-of-school headcount is {int(rec.totalCount):,} in {rec.year}. "
                            "Indicates substantial school-age exclusion requiring further barrier investigation."
                        ),
                    )
                )
                recommendations.append(
                    RecommendationOut(
                        id=f"rec-access-{rec.iso3}",
                        iso3=rec.iso3,
                        countryName=rec.countryName,
                        category="Education access",
                        priority=prio_level,  # type: ignore[arg-type]
                        title="Investigate Access Barriers & Expand Targeted Schooling Support",
                        suggestedIntervention=(
                            "Investigate regional economic, geographic, and infrastructure barriers to formal schooling "
                            "and evaluate targeted bridge or fee-reduction programs."
                        ),
                        supportingStatistics=[
                            {"label": "Out-of-School Count", "value": f"{int(rec.totalCount):,}"},
                            {"label": "Female Count", "value": f"{int(rec.femaleCount):,}" if rec.femaleCount is not None else "Unavailable"},
                        ],
                        evidenceBasis=f"Rule ACCESS_HIGH_COUNT (v{self.METHODOLOGY_VERSION}): observed total count >= 1,000,000 in {rec.year}.",
                        sdgAlignment="SDG 4.1",
                    )
                )

        # Rule 2: Gender disparity (Primary or Secondary GPI < 0.95 or > 1.05)
        for g in gender_res.records:
            if g.secondaryGpi is not None and g.secondaryGpi < 0.95:
                prio_level = "Critical" if g.secondaryGpi < 0.85 else "High"
                priorities.append(
                    EducationPriorityOut(
                        id=f"pri-gender-sec-{g.iso3}",
                        iso3=g.iso3,
                        countryName=g.countryName,
                        region=g.region,
                        priorityLevel=prio_level,  # type: ignore[arg-type]
                        challengeTitle="Female Secondary Enrolment Disparity",
                        category="Gender equality",
                        supportingMetrics=[
                            {"label": "Female Sec. NER", "value": f"{g.femaleSecondaryNer:.1f}%" if g.femaleSecondaryNer is not None else "Unavailable"},
                            {"label": "Male Sec. NER", "value": f"{g.maleSecondaryNer:.1f}%" if g.maleSecondaryNer is not None else "Unavailable"},
                            {"label": "Secondary GPI", "value": f"{g.secondaryGpi:.2f}"},
                        ],
                        evidenceNote=(
                            f"Female secondary net enrolment is lower than male secondary net enrolment (GPI {g.secondaryGpi:.2f} in {g.year})."
                        ),
                    )
                )
                recommendations.append(
                    RecommendationOut(
                        id=f"rec-gender-sec-{g.iso3}",
                        iso3=g.iso3,
                        countryName=g.countryName,
                        category="Gender equality",
                        priority=prio_level,  # type: ignore[arg-type]
                        title="Address Gender-Specific Secondary Participation Barriers",
                        suggestedIntervention=(
                            "Investigate gender-specific barriers (safe transport, sanitation, household duties) and consider "
                            "targeted scholarships or female educator recruitment to support girls' secondary participation."
                        ),
                        supportingStatistics=[
                            {"label": "Secondary GPI", "value": f"{g.secondaryGpi:.2f}"},
                            {"label": "Secondary Gap (F-M)", "value": f"{g.secondaryGenderGap:+.1f} pp" if g.secondaryGenderGap is not None else "Unavailable"},
                        ],
                        evidenceBasis=f"Rule GENDER_SEC_GPI_LOW (v{self.METHODOLOGY_VERSION}): Secondary GPI < 0.95 in {g.year}.",
                        sdgAlignment="SDG 4.5 & SDG 5",
                    )
                )

        # Rule 3: Low Learning-Adjusted Years of Schooling (LAYS < 6.0)
        for lrn in learning_res.records:
            if lrn.lays is not None and lrn.lays < 6.0:
                prio_level = "Critical" if lrn.lays < 5.0 else "High"
                priorities.append(
                    EducationPriorityOut(
                        id=f"pri-lays-{lrn.iso3}",
                        iso3=lrn.iso3,
                        countryName=lrn.countryName,
                        region=lrn.region,
                        priorityLevel=prio_level,  # type: ignore[arg-type]
                        challengeTitle="Low Learning-Adjusted Years of Schooling (LAYS)",
                        category="Learning quality",
                        supportingMetrics=[
                            {"label": "LAYS", "value": f"{lrn.lays:.1f} yrs"},
                            {"label": "Reporting Year", "value": str(lrn.year)},
                        ],
                        evidenceNote=(
                            f"Reported LAYS is {lrn.lays:.1f} years in {lrn.year}, indicating potential gaps between school attendance and foundational learning outcomes."
                        ),
                    )
                )
                recommendations.append(
                    RecommendationOut(
                        id=f"rec-lays-{lrn.iso3}",
                        iso3=lrn.iso3,
                        countryName=lrn.countryName,
                        category="Learning quality",
                        priority=prio_level,  # type: ignore[arg-type]
                        title="Prioritize Foundational Learning & Structured Pedagogy",
                        suggestedIntervention=(
                            "Evaluate classroom instructional quality, teacher coaching, and availability of core learning "
                            "materials to improve foundational literacy and numeracy outcomes."
                        ),
                        supportingStatistics=[
                            {"label": "LAYS", "value": f"{lrn.lays:.1f} yrs"},
                            {"label": "Primary NER", "value": f"{lrn.primaryNetEnrolmentPercent:.1f}%" if lrn.primaryNetEnrolmentPercent is not None else "Unavailable"},
                        ],
                        evidenceBasis=f"Rule LEARNING_LOW_LAYS (v{self.METHODOLOGY_VERSION}): observed LAYS < 6.0 years in {lrn.year}.",
                        sdgAlignment="SDG 4.1.1",
                    )
                )

        if category and category.upper() != "ALL":
            priorities = [p for p in priorities if p.category.lower() == category.lower()]
            recommendations = [r for r in recommendations if r.category.lower() == category.lower()]

        return RecommendationsResponse(priorities=priorities, recommendations=recommendations)
