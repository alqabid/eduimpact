import re
from typing import List, Optional

from sqlalchemy.orm import Session

from app.core.cache import api_cache
from app.database.repositories.education_repo import EducationRepository
from app.schemas.api import (
    ChatActionLink,
    ChatRequest,
    ChatResponse,
    CountryInterventionProfile,
    InterventionsOverviewResponse,
)
from app.services.intervention_engine import InterventionEngineService


def _fmt_count(val: Optional[float]) -> str:
    if val is None:
        return "Unavailable"
    if val >= 1_000_000:
        return f"{val / 1_000_000:.2f}M"
    if val >= 1_000:
        return f"{val / 1_000:.1f}K"
    return f"{int(val):,}"


class ChatbotService:
    """
    Data-grounded assistant that answers questions using live PostgreSQL + ND-GAIN
    analytics, matched SDG 12 interventions, and verified ML model metrics.
    """

    DEFAULT_SUGGESTIONS = [
        "Analyze Nigeria",
        "Top retention leak countries",
        "How does the SDG 12 planner work?",
        "How accurate is the ML model?",
    ]

    def __init__(self, db: Session):
        self.db = db

    def _get_interventions(self) -> InterventionsOverviewResponse:
        return api_cache.get_or_set(
            (id(self.db.get_bind()), "interventions", "ALL", None),
            lambda: InterventionEngineService(EducationRepository(self.db)).get_overview(),
        )

    def _find_country_in_message(
        self, text: str, profiles: List[CountryInterventionProfile], fallback_iso: Optional[str]
    ) -> Optional[CountryInterventionProfile]:
        lower = text.lower()
        # Match full country name (longest names first to avoid partial collisions)
        for p in sorted(profiles, key=lambda x: len(x.countryName), reverse=True):
            if re.search(rf"\b{re.escape(p.countryName.lower())}\b", lower):
                return p
        # Match ISO3 uppercase token if typed explicitly
        tokens = set(re.findall(r"\b[A-Z]{3}\b", text.upper()))
        for p in profiles:
            if p.iso3 in tokens:
                return p
        if fallback_iso and fallback_iso.upper() != "ALL":
            for p in profiles:
                if p.iso3 == fallback_iso.upper():
                    return p
        return None

    def answer(self, req: ChatRequest) -> ChatResponse:
        text = req.message.strip()
        lower = text.lower()
        overview = self._get_interventions()
        profiles = overview.profiles

        # 1. Country-specific diagnostic query
        matched_country = self._find_country_in_message(text, profiles, req.countryIso3)
        if matched_country and (
            any(
                k in lower
                for k in (
                    "tell me",
                    "analyze",
                    "analyse",
                    "about",
                    "status",
                    "profile",
                    "what",
                    "how",
                    "why",
                    "recommend",
                    "need",
                    "score",
                )
            )
            or len(text.split()) <= 3
        ):
            p = matched_country
            score_txt = f"{p.efficiencyScore:.1f}/100 ({p.priorityTier})" if p.efficiencyScore is not None else "Insufficient Data"
            lays_txt = f"{p.lays:.1f} yrs" if p.lays is not None else "Unavailable"
            drop_txt = f"{p.retentionDropOffPp:.1f} pp (proxy)" if p.retentionDropOffPp is not None else "Unavailable"
            nd_txt = f"{p.climateUrgencyScore:.1f}/100" if p.climateUrgencyScore is not None else "Unavailable"
            reply = (
                f"{p.countryName} ({p.iso3}, {p.region}) is classified as **{p.failureLabel}** "
                f"with an Education Efficiency Priority of {score_txt}.\n\n"
                f"• Out-of-School Population: {_fmt_count(p.ooscTotal)}\n"
                f"• Primary-to-Secondary Drop-off: {drop_txt}\n"
                f"• Learning-Adjusted Years (LAYS): {lays_txt}\n"
                f"• ND-GAIN Climate Urgency: {nd_txt}\n\n"
                f"**Matched SDG 12 Action:** {p.matchedInterventionTitle} — {p.whyThisPreventsWaste}"
            )
            return ChatResponse(
                reply=reply,
                suggestedQuestions=[
                    "Top retention leak countries",
                    "How does the SDG 12 planner work?",
                    "Show quality trap countries",
                ],
                actions=[
                    ChatActionLink(label="Open Where to Act", to="/intelligence/priorities"),
                    ChatActionLink(label="Open SDG 12 Planner", to="/sustainability/resources"),
                ],
            )

        # 2. Bottleneck / Archetype ranking queries
        archetype_map = {
            "retention": ("RETENTION_LEAK", "Primary-to-Secondary Retention Leak"),
            "drop": ("RETENTION_LEAK", "Primary-to-Secondary Retention Leak"),
            "quality": ("QUALITY_TRAP", "Learning Quality Trap"),
            "lays": ("QUALITY_TRAP", "Learning Quality Trap"),
            "access": ("ACCESS_GAP", "Access & Exclusion Crisis"),
            "out-of-school": ("ACCESS_GAP", "Access & Exclusion Crisis"),
            "out of school": ("ACCESS_GAP", "Access & Exclusion Crisis"),
            "oosc": ("ACCESS_GAP", "Access & Exclusion Crisis"),
            "gender": ("GENDER_BARRIER", "Gender Participation Barrier"),
            "girl": ("GENDER_BARRIER", "Gender Participation Barrier"),
            "ready": ("READY_TO_SCALE", "Ready to Scale Sustainability"),
            "scale": ("READY_TO_SCALE", "Ready to Scale Sustainability"),
        }
        for kw, (arch_code, arch_label) in archetype_map.items():
            if kw in lower and any(
                w in lower for w in ("top", "which", "list", "show", "highest", "countries", "most", "worst")
            ):
                hits = [p for p in profiles if p.failureType == arch_code][:5]
                if not hits:
                    return ChatResponse(
                        reply=f"No countries currently match {arch_label} in the active dataset.",
                        suggestedQuestions=self.DEFAULT_SUGGESTIONS,
                    )
                lines = [
                    f"• {p.countryName} ({p.iso3}) — Efficiency {p.efficiencyScore or 0:.1f}, "
                    f"Climate Urgency {p.climateUrgencyScore if p.climateUrgencyScore is not None else 'N/A'}"
                    for p in hits
                ]
                total_arch = overview.archetypeCounts.get(arch_code, len(hits))
                reply = (
                    f"There are **{total_arch}** countries classified under **{arch_label}** "
                    f"(out of {overview.countriesAnalysed} analysed). Top priorities:\n\n"
                    + "\n".join(lines)
                )
                return ChatResponse(
                    reply=reply,
                    suggestedQuestions=[
                        f"Tell me about {hits[0].countryName}",
                        "How does the SDG 12 planner work?",
                    ],
                    actions=[
                        ChatActionLink(label="Filter on Where to Act", to="/intelligence/priorities"),
                        ChatActionLink(label="View Retention Proxy", to="/education/retention"),
                    ],
                )

        # 3. SDG 12 Planner & Reuse Assumptions
        if any(k in lower for k in ("sdg 12", "planner", "kit", "reusable", "waste", "paper", "climate", "nd-gain", "ndgain")):
            reply = (
                "The **SDG 12 Resource & Curriculum Planner** allocates durable reusable learning kits and "
                "sustainability curriculum grants using each country's Education Efficiency Score and ND-GAIN "
                "climate urgency (covering 186 countries).\n\n"
                "• **3× Circular Reuse Assumption:** 1 durable kit serves 3 student cohorts over 3 years, "
                "avoiding 2 single-use textbook sets.\n"
                "• **Paper Waste Estimate:** Each avoided single-use textbook set saves ~1.4 kg of paper and binding.\n"
                "• **Climate Targeting:** You can toggle ND-GAIN climate priority to direct curricula and kits to high-risk regions first."
            )
            return ChatResponse(
                reply=reply,
                suggestedQuestions=[
                    "Analyze Nigeria",
                    "Top retention leak countries",
                    "How accurate is the ML model?",
                ],
                actions=[
                    ChatActionLink(label="Launch SDG 12 Planner", to="/sustainability/resources"),
                    ChatActionLink(label="See Where to Act", to="/intelligence/priorities"),
                ],
            )

        # 4. ML Models & Methodology
        if any(k in lower for k in ("model", "ml", "predict", "forecast", "accurate", "accuracy", "r2", "methodology", "dataset", "data")):
            reply = (
                "EduImpact integrates **6 datasets** (4 core education CSVs + University of Notre Dame ND-GAIN "
                "Vulnerability & Readiness) and two validated Scikit-learn pipelines:\n\n"
                "• **Model A (Out-of-School Forecaster):** Linear Regression (`Year`, `oosc_lag_1`), evaluated "
                "out-of-sample on 2010–2019 (`R² = 0.9888`, `MAE = 35,979`).\n"
                "• **Model B (LAYS Predictor — Experimental):** Linear Regression on 4 NER features (`R² = 0.8993`, `MAE = 0.751 yrs`), "
                "marked experimental due to smaller complete-feature sample size (86 train / 30 test).\n"
                "• **Data Integrity:** Proxies (like Primary NER − Secondary NER drop-off) and forecasts are always labeled separately from reported statistics."
            )
            return ChatResponse(
                reply=reply,
                suggestedQuestions=[
                    "Analyze Nigeria",
                    "How does the SDG 12 planner work?",
                    "Top quality trap countries",
                ],
                actions=[
                    ChatActionLink(label="Open AI Predictions", to="/intelligence/predictions"),
                    ChatActionLink(label="Read Methodology", to="/info/methodology"),
                ],
            )

        # 5. Default helpful overview
        reply = (
            f"I can help you explore EduImpact's live data across **{overview.countriesAnalysed} countries** "
            f"({overview.ndgainCoverageCount} matched with ND-GAIN climate scores).\n\n"
            "Try asking about a specific country (e.g., *\"Analyze Nigeria\"*), a bottleneck "
            "(e.g., *\"Top retention leak countries\"*), the **SDG 12 Planner**, or the **ML models**."
        )
        return ChatResponse(
            reply=reply,
            suggestedQuestions=self.DEFAULT_SUGGESTIONS,
            actions=[
                ChatActionLink(label="Open Global Overview", to="/overview"),
                ChatActionLink(label="See Where to Act", to="/intelligence/priorities"),
            ],
        )
