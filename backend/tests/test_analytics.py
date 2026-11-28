from app.services.analytics.access import compute_oosc_rate, compute_total_oosc
from app.services.analytics.gender import compute_gender_gap, compute_gpi, interpret_gpi
from app.services.analytics.trends import calculate_historical_changes
from app.services.analytics.vulnerability import compute_vulnerability_score


def test_out_of_school_totals_and_rates():
    assert compute_total_oosc(410_000, 430_000, None) == 840_000.0
    # Never coerce missing male/female to zero
    assert compute_total_oosc(410_000, None, None) is None
    assert compute_oosc_rate(840_000, None) is None
    assert compute_oosc_rate(840_000, 0) is None
    assert compute_oosc_rate(840_000, 16_800_000) == 5.0


def test_gender_gap_and_gpi():
    assert compute_gender_gap(88.0, 87.0) == 1.0
    assert compute_gender_gap(40.0, 50.0) == -10.0
    assert compute_gender_gap(None, 50.0) is None

    assert compute_gpi(88.0, 87.0) == 1.011
    assert compute_gpi(40.0, 50.0) == 0.8
    assert compute_gpi(40.0, 0.0) is None
    assert compute_gpi(None, 50.0) is None
    assert "parity" in interpret_gpi(1.0).lower()
    assert "female" in interpret_gpi(0.8).lower()


def test_historical_trends_ignore_missing_gaps():
    series = [(2018, 100.0), (2019, 110.0), (2020, None), (2021, 120.0)]
    res = calculate_historical_changes(series)
    assert res[1]["yoyChange"] == 10.0
    assert res[1]["percentChange"] == 10.0
    # Missing 2020 breaks consecutive chain; 2021 must not compare against 2019 or 0
    assert res[2]["value"] is None
    assert res[3]["yoyChange"] is None


def test_vulnerability_scoring_completeness():
    high_risk = compute_vulnerability_score("NGA", "Nigeria", "Sub-Saharan Africa", 2020, 38.0, 0.75, 4.0)
    assert high_risk.compositeScore is not None
    assert high_risk.riskTier in ("High", "Critical")
    assert high_risk.dataCompletenessPercent == 100

    moderate = compute_vulnerability_score("GHA", "Ghana", "Sub-Saharan Africa", 2020, 68.0, 0.85, 4.8)
    assert moderate.riskTier == "Moderate"

    insufficient = compute_vulnerability_score("TCD", "Chad", "Sub-Saharan Africa", 2020, None, None, 4.0)
    assert insufficient.compositeScore is None
    assert insufficient.riskTier == "Insufficient Data"
