from typing import Any, Dict, List, Optional, Tuple


def calculate_historical_changes(
    series: List[Tuple[int, Optional[float]]],
) -> List[Dict[str, Any]]:
    """
    Calculate year-to-year and percentage changes for consecutive non-null observations.
    Never treats missing years as zero.
    """
    ordered = sorted(series, key=lambda x: x[0])
    results: List[Dict[str, Any]] = []
    prev_year: Optional[int] = None
    prev_val: Optional[float] = None

    for year, value in ordered:
        yoy_change: Optional[float] = None
        pct_change: Optional[float] = None

        if (
            value is not None
            and prev_val is not None
            and prev_year is not None
            and (year - prev_year) == 1
        ):
            yoy_change = round(value - prev_val, 3)
            if prev_val != 0:
                pct_change = round(((value - prev_val) / abs(prev_val)) * 100.0, 2)

        results.append(
            {
                "year": year,
                "value": value,
                "yoyChange": yoy_change,
                "percentChange": pct_change,
            }
        )

        if value is not None:
            prev_year = year
            prev_val = value
        else:
            prev_year = None
            prev_val = None

    return results
