import math
from typing import Any, Dict, List, Optional, Tuple

from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import (
    CountryInterventionProfile,
    FailureArchetype,
    InterventionAllocationRow,
    InterventionPlanRequest,
    InterventionPlanResponse,
    InterventionsOverviewResponse,
)
from app.utils.entities import get_country_geo_metadata

INTERVENTION_INDICATORS = [
    "formal_education_share",
    "oosc_male_count",
    "oosc_female_count",
    "ner_primary_female",
    "ner_primary_male",
    "ner_secondary_female",
    "ner_secondary_male",
    "lays",
    "ndgain_vulnerability",
    "ndgain_readiness",
]

ARCHETYPE_META: Dict[FailureArchetype, Dict[str, Any]] = {
    "ACCESS_GAP": {
        "label": "Access & Exclusion Crisis",
        "title": "Targeted Bridge Classrooms & Community Outreach",
        "summary": (
            "Deploy modular, community-anchored learning hubs and fee-free bridge schooling in high-OOSC "
            "districts instead of uniform national textbook distributions."
        ),
        "waste": (
            "Prevents printing and shipping materials to districts where children are not yet enrolled, "
            "focusing physical infrastructure only where exclusion is concentrated."
        ),
        "sdgs": ["SDG 4.1", "SDG 4.5", "SDG 12.2"],
    },
    "RETENTION_LEAK": {
        "label": "Primary-to-Secondary Retention Leak",
        "title": "Cohort Transition Support & Portable Reusable Kits",
        "summary": (
            "Pair Grade 6-to-secondary transition stipends with durable, multi-year reusable learning kits "
            "that follow students into lower secondary school."
        ),
        "waste": (
            "Protects 6 years of prior primary schooling investment from being lost at secondary entry, "
            "reducing dropout-driven waste of classrooms, teachers, and textbooks."
        ),
        "sdgs": ["SDG 4.1", "SDG 4.4", "SDG 12.5"],
    },
    "QUALITY_TRAP": {
        "label": "Learning Quality Trap",
        "title": "Structured Pedagogy & Shared Reusable Learning Kits",
        "summary": (
            "Reallocate consumable workbook budgets toward durable, shared classroom literacy/numeracy kits "
            "and structured teacher coaching so enrolled years convert into LAYS."
        ),
        "waste": (
            "Eliminates 'empty schooling'—years of facilities, energy, and printed materials spent without "
            "producing foundational literacy or numeracy."
        ),
        "sdgs": ["SDG 4.1.1", "SDG 4.c", "SDG 12.2"],
    },
    "GENDER_BARRIER": {
        "label": "Gender Participation Barrier",
        "title": "Girls' Secondary Retention & Safe-Transition Package",
        "summary": (
            "Address gender-specific drop-off (safe transport, sanitation, female mentorship) alongside "
            "targeted secondary learning materials."
        ),
        "waste": (
            "Unlocks underutilized secondary school capacity and prevents gender-based exclusion from "
            "eroding national human-capital and climate-adaptation readiness."
        ),
        "sdgs": ["SDG 4.5", "SDG 5.1", "SDG 12.8"],
    },
    "READY_TO_SCALE": {
        "label": "Ready to Scale Sustainability",
        "title": "SDG 12 Circular-Economy & Climate Curricula Rollout",
        "summary": (
            "Embed sustainability literacy (SDG 12.8), repair-and-reuse textbook libraries, and local "
            "climate-resilience modules across existing schools."
        ),
        "waste": (
            "With foundational access, retention, and learning stable, schools can immediately cut "
            "per-student material churn and accelerate climate-literate citizenship."
        ),
        "sdgs": ["SDG 4.7", "SDG 12.5", "SDG 12.8"],
    },
    "INSUFFICIENT_DATA": {
        "label": "Insufficient Data",
        "title": "Baseline Education & Resilience Audit",
        "summary": (
            "Collect primary/secondary net enrolment, LAYS, and out-of-school baseline indicators before "
            "committing large-scale material allocations."
        ),
        "waste": "Avoids misallocating educational kits or curricula without verified baseline need.",
        "sdgs": ["SDG 4", "SDG 12"],
    },
}


def _avg_pair(a: Optional[float], b: Optional[float]) -> Optional[float]:
    if a is not None and b is not None:
        return round((a + b) / 2.0, 2)
    return a if a is not None else b


def _gpi(female: Optional[float], male: Optional[float]) -> Optional[float]:
    if female is None or male is None or male <= 0:
        return None
    return round(female / male, 3)


def _classify_archetype(
    formal_share: Optional[float],
    oosc_total: Optional[float],
    retention_dropoff_pp: Optional[float],
    lays: Optional[float],
    primary_gpi: Optional[float],
    secondary_gpi: Optional[float],
    edu_components: int,
) -> FailureArchetype:
    if edu_components < 2:
        return "INSUFFICIENT_DATA"

    # Compute normalized severity signals (0-100) to pick the dominant bottleneck
    candidates: List[Tuple[float, FailureArchetype]] = []

    if formal_share is not None or oosc_total is not None:
        share_sev = max(0.0, (85.0 - formal_share) * 2.5) if formal_share is not None else 0.0
        oosc_sev = (
            min(100.0, (math.log10(1.0 + oosc_total) / 7.0) * 100.0)
            if oosc_total is not None and oosc_total >= 500_000
            else 0.0
        )
        access_sev = max(share_sev, oosc_sev)
        if (formal_share is not None and formal_share < 75.0) or (
            oosc_total is not None and oosc_total >= 1_000_000
        ):
            candidates.append((access_sev, "ACCESS_GAP"))

    if retention_dropoff_pp is not None and retention_dropoff_pp >= 15.0:
        candidates.append((min(100.0, retention_dropoff_pp * 1.6), "RETENTION_LEAK"))

    if lays is not None and lays < 6.5:
        candidates.append((min(100.0, ((14.0 - lays) / 14.0) * 100.0), "QUALITY_TRAP"))

    gpi_devs = [abs(1.0 - g) for g in (primary_gpi, secondary_gpi) if g is not None]
    if gpi_devs and max(gpi_devs) >= 0.07:
        candidates.append((min(100.0, max(gpi_devs) * 280.0), "GENDER_BARRIER"))

    if not candidates:
        return "READY_TO_SCALE"

    candidates.sort(key=lambda item: item[0], reverse=True)
    return candidates[0][1]


class InterventionEngineService:
    """
    Matches each country's specific education bottleneck (access, retention proxy,
    learning quality, or gender barrier) and ND-GAIN climate-resilience profile to
    a targeted SDG 12 intervention, and computes transparent resource plans.
    """

    def __init__(self, repo: EducationRepository):
        self.repo = repo

    def get_overview(
        self,
        country_code: Optional[str] = None,
        year: Optional[int] = None,
    ) -> InterventionsOverviewResponse:
        rows = self.repo.get_observations(
            indicator_codes=INTERVENTION_INDICATORS,
            country_code=country_code,
            year=None,
            entity_type="country",
        )

        # Keep latest non-null observation per indicator (<= year if specified)
        by_country: Dict[str, Dict[str, Any]] = {}
        for obs, entity, ind in rows:
            if obs.value is None or not entity.code:
                continue
            if year is not None and obs.year > year:
                continue
            bucket = by_country.setdefault(
                entity.code,
                {
                    "iso3": entity.code,
                    "countryName": entity.name,
                    "region": entity.region or get_country_geo_metadata(entity.code)[1],
                    "latest": {},  # ind_code -> (year, value)
                },
            )
            prev = bucket["latest"].get(ind.indicator_code)
            if prev is None or obs.year >= prev[0]:
                bucket["latest"][ind.indicator_code] = (obs.year, float(obs.value))

        profiles: List[CountryInterventionProfile] = []
        ndgain_count = 0

        for iso3, info in by_country.items():
            latest: Dict[str, Tuple[int, float]] = info["latest"]

            def val(code: str) -> Optional[float]:
                return latest[code][1] if code in latest else None

            edu_years = [
                latest[c][0]
                for c in latest
                if c not in ("ndgain_vulnerability", "ndgain_readiness")
            ]
            ref_year = max(edu_years) if edu_years else None

            formal_share = val("formal_education_share")
            oosc_m = val("oosc_male_count")
            oosc_f = val("oosc_female_count")
            oosc_total = (
                round((oosc_m or 0.0) + (oosc_f or 0.0), 0)
                if (oosc_m is not None or oosc_f is not None)
                else None
            )
            pri_avg = _avg_pair(val("ner_primary_female"), val("ner_primary_male"))
            sec_avg = _avg_pair(val("ner_secondary_female"), val("ner_secondary_male"))
            retention_dropoff = (
                round(max(0.0, pri_avg - sec_avg), 2)
                if pri_avg is not None and sec_avg is not None
                else None
            )
            lays = val("lays")
            lost_lays = round(max(0.0, 14.0 - lays), 2) if lays is not None else None
            pri_gpi = _gpi(val("ner_primary_female"), val("ner_primary_male"))
            sec_gpi = _gpi(val("ner_secondary_female"), val("ner_secondary_male"))

            nd_vuln = val("ndgain_vulnerability")
            nd_ready = val("ndgain_readiness")
            if nd_vuln is not None:
                ndgain_count += 1
            climate_urgency: Optional[float] = None
            if nd_vuln is not None and nd_ready is not None:
                climate_urgency = round(
                    min(100.0, max(0.0, (nd_vuln * 0.7 + (1.0 - nd_ready) * 0.3) * 100.0)),
                    1,
                )
            elif nd_vuln is not None:
                climate_urgency = round(min(100.0, max(0.0, nd_vuln * 100.0)), 1)

            # Component scores (0-100, higher = greater need / underutilization)
            components: List[Tuple[float, float]] = []
            if lays is not None:
                components.append((0.30, max(0.0, min(100.0, ((14.0 - lays) / 14.0) * 100.0))))
            if retention_dropoff is not None:
                components.append((0.25, max(0.0, min(100.0, retention_dropoff * 1.5))))
            if formal_share is not None or oosc_total is not None:
                acc_s = (100.0 - formal_share) if formal_share is not None else 0.0
                oosc_s = (
                    min(100.0, (math.log10(1.0 + oosc_total) / 7.0) * 100.0)
                    if oosc_total is not None
                    else 0.0
                )
                components.append((0.25, max(acc_s, oosc_s)))
            gpi_devs = [abs(1.0 - g) for g in (pri_gpi, sec_gpi) if g is not None]
            if gpi_devs:
                components.append((0.10, min(100.0, max(gpi_devs) * 250.0)))

            edu_components = len(components)
            if climate_urgency is not None:
                components.append((0.10, climate_urgency))

            completeness = round((edu_components / 4.0) * 100)
            efficiency_score: Optional[float] = None
            tier: str = "Insufficient Data"
            if edu_components >= 2:
                w_sum = sum(w * s for w, s in components)
                w_tot = sum(w for w, _ in components)
                efficiency_score = round(w_sum / w_tot, 1)
                if efficiency_score >= 60:
                    tier = "Critical"
                elif efficiency_score >= 42:
                    tier = "High"
                elif efficiency_score >= 25:
                    tier = "Moderate"
                else:
                    tier = "Low"

            archetype = _classify_archetype(
                formal_share, oosc_total, retention_dropoff, lays, pri_gpi, sec_gpi, edu_components
            )
            meta = ARCHETYPE_META[archetype]

            profiles.append(
                CountryInterventionProfile(
                    iso3=iso3,
                    countryName=info["countryName"],
                    region=info["region"],
                    referenceYear=ref_year,
                    failureType=archetype,
                    failureLabel=meta["label"],
                    efficiencyScore=efficiency_score,
                    priorityTier=tier,  # type: ignore[arg-type]
                    formalEducationShare=round(formal_share, 2) if formal_share is not None else None,
                    ooscTotal=oosc_total,
                    primaryNerAvg=pri_avg,
                    secondaryNerAvg=sec_avg,
                    retentionDropOffPp=retention_dropoff,
                    lays=round(lays, 2) if lays is not None else None,
                    lostLearningYears=lost_lays,
                    primaryGpi=pri_gpi,
                    secondaryGpi=sec_gpi,
                    climateVulnerability=round(nd_vuln, 3) if nd_vuln is not None else None,
                    climateReadiness=round(nd_ready, 3) if nd_ready is not None else None,
                    climateUrgencyScore=climate_urgency,
                    matchedInterventionTitle=meta["title"],
                    matchedInterventionSummary=meta["summary"],
                    whyThisPreventsWaste=meta["waste"],
                    sdgTargets=meta["sdgs"],
                    dataCompletenessPercent=completeness,
                )
            )

        profiles.sort(
            key=lambda p: (p.efficiencyScore is not None, p.efficiencyScore or -1.0),
            reverse=True,
        )

        archetype_counts: Dict[str, int] = {}
        for p in profiles:
            archetype_counts[p.failureType] = archetype_counts.get(p.failureType, 0) + 1

        return InterventionsOverviewResponse(
            archetypeCounts=archetype_counts,
            countriesAnalysed=len(profiles),
            ndgainCoverageCount=ndgain_count,
            methodologySummary=(
                "Each country's Education Efficiency & SDG 12 Priority Score (0-100) combines learning quality "
                "deficit (30%), primary-to-secondary enrolment drop-off proxy (25%), access/OOSC exclusion (25%), "
                "gender parity deviation (10%), and ND-GAIN climate adaptation urgency (10%). Countries are matched "
                "to the intervention archetype addressing their dominant bottleneck."
            ),
            proxiesAndLimitations=[
                "Primary-to-secondary drop-off is a cross-sectional proxy (Primary NER minus Secondary NER), not a longitudinal cohort dropout rate.",
                "Lost learning years are benchmarked against 14.0 Learning-Adjusted Years of Schooling (LAYS); no national expenditure dataset is ingested.",
                "Climate urgency uses University of Notre Dame ND-GAIN Vulnerability & Readiness scores.",
            ],
            profiles=profiles,
        )

    def build_plan(self, req: InterventionPlanRequest) -> InterventionPlanResponse:
        overview = self.get_overview()
        eligible = [
            p
            for p in overview.profiles
            if p.efficiencyScore is not None
            and p.failureType != "INSUFFICIENT_DATA"
            and (req.focusRegion.upper() == "ALL" or p.region.lower() == req.focusRegion.lower())
            and (req.targetArchetype.upper() == "ALL" or p.failureType == req.targetArchetype)
        ]

        if not eligible:
            return InterventionPlanResponse(
                totalKitsAllocated=0,
                totalCurriculaGrantsAssigned=0,
                countriesTargeted=0,
                estimatedStudentsReached=0,
                estimatedSingleUseSetsAvoided=0,
                estimatedPaperSavedKg=0.0,
                climatePrioritySharePercent=0.0,
                assumptions=[
                    "No eligible countries matched the selected region or archetype filter."
                ],
                allocations=[],
            )

        def weight_for(p: CountryInterventionProfile) -> float:
            base = p.efficiencyScore or 0.0
            if req.prioritizeClimate and p.climateUrgencyScore is not None:
                return base * 0.70 + p.climateUrgencyScore * 0.30
            return base

        weighted = sorted(
            [(p, weight_for(p)) for p in eligible],
            key=lambda item: item[1],
            reverse=True,
        )
        # Focus reusable kits on top 25 highest-need countries (or all if fewer)
        kit_targets = weighted[:25]
        total_w = sum(w for _, w in kit_targets) or 1.0

        # Allocate sustainability curricula grants to top N by climate urgency + readiness/need
        curriculum_ranked = sorted(
            eligible,
            key=lambda p: (
                (p.climateUrgencyScore or 0.0) * 0.6
                + (p.efficiencyScore or 0.0) * 0.4
            ),
            reverse=True,
        )
        grant_isos = {p.iso3 for p in curriculum_ranked[: req.sustainabilityCurriculaGrants]}

        # Integer kit allocation preserving exact sum = req.reusableKits
        raw_kits = [(p, (w / total_w) * req.reusableKits) for p, w in kit_targets]
        kit_map: Dict[str, int] = {p.iso3: int(math.floor(amt)) for p, amt in raw_kits}
        remainder = req.reusableKits - sum(kit_map.values())
        for p, amt in sorted(raw_kits, key=lambda x: x[1] - math.floor(x[1]), reverse=True)[:remainder]:
            kit_map[p.iso3] += 1

        reuse_factor = 3  # 1 durable reusable kit serves 3 student cohorts over 3 years
        paper_kg_per_single_use_set = 1.4  # stated lifecycle paper estimate per avoided set

        rows: List[InterventionAllocationRow] = []
        targeted_isos = set(kit_map.keys()) | grant_isos
        for p in eligible:
            if p.iso3 not in targeted_isos:
                continue
            kits = kit_map.get(p.iso3, 0)
            students_reached = kits * reuse_factor
            avoided_sets = kits * (reuse_factor - 1)
            rows.append(
                InterventionAllocationRow(
                    iso3=p.iso3,
                    countryName=p.countryName,
                    region=p.region,
                    failureType=p.failureType,
                    failureLabel=p.failureLabel,
                    efficiencyScore=p.efficiencyScore or 0.0,
                    climateUrgencyScore=p.climateUrgencyScore,
                    allocatedKits=kits,
                    curriculumGrantAssigned=p.iso3 in grant_isos,
                    estimatedStudentsReached=students_reached,
                    estimatedSingleUseSetsAvoided=avoided_sets,
                    matchedInterventionTitle=p.matchedInterventionTitle,
                )
            )

        rows.sort(
            key=lambda r: (r.allocatedKits, r.curriculumGrantAssigned, r.efficiencyScore),
            reverse=True,
        )

        total_kits = sum(r.allocatedKits for r in rows)
        total_students = sum(r.estimatedStudentsReached for r in rows)
        total_avoided = sum(r.estimatedSingleUseSetsAvoided for r in rows)
        climate_kits = sum(
            r.allocatedKits for r in rows if (r.climateUrgencyScore or 0.0) >= 50.0
        )
        climate_share = round((climate_kits / total_kits) * 100.0, 1) if total_kits > 0 else 0.0

        return InterventionPlanResponse(
            totalKitsAllocated=total_kits,
            totalCurriculaGrantsAssigned=sum(1 for r in rows if r.curriculumGrantAssigned),
            countriesTargeted=len(rows),
            estimatedStudentsReached=total_students,
            estimatedSingleUseSetsAvoided=total_avoided,
            estimatedPaperSavedKg=round(total_avoided * paper_kg_per_single_use_set, 1),
            climatePrioritySharePercent=climate_share,
            assumptions=[
                "Model assumption: Each durable reusable kit serves 3 cohorts over a 3-year lifecycle (avoiding 2 single-use textbook sets per kit).",
                "Model assumption: Each avoided single-use textbook set represents ~1.4 kg of printed paper & binding material.",
                "Kit pool is distributed across the top 25 eligible countries weighted by Efficiency Score"
                + (" and ND-GAIN climate urgency (70/30)." if req.prioritizeClimate else "."),
                "Sustainability curriculum grants prioritize countries with the highest combined ND-GAIN climate urgency and education need.",
            ],
            allocations=rows,
        )
