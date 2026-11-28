from typing import Optional, Tuple

AGGREGATE_KEYWORDS = (
    "world",
    "income",
    "africa",
    "asia",
    "europe",
    "america",
    "oceania",
    "oecd",
    "unicef",
    "unesco",
    "sdg",
    "region",
    "developing",
    "developed",
    "least developed",
    "small island",
    "landlocked",
    "fragile",
    "arab world",
    "euro area",
    "european union",
    "(who)",
    "(wb)",
)

# Common ISO3 -> (iso_numeric, region) lookup for geospatial map alignment
COUNTRY_METADATA: dict[str, Tuple[str, str]] = {
    "AFG": ("004", "South Asia"),
    "ALB": ("008", "Europe & Central Asia"),
    "DZA": ("012", "Middle East & North Africa"),
    "AGO": ("024", "Sub-Saharan Africa"),
    "ARG": ("032", "Latin America & Caribbean"),
    "AUS": ("036", "East Asia & Pacific"),
    "AUT": ("040", "Europe & Central Asia"),
    "BGD": ("050", "South Asia"),
    "BEL": ("056", "Europe & Central Asia"),
    "BEN": ("204", "Sub-Saharan Africa"),
    "BOL": ("068", "Latin America & Caribbean"),
    "BRA": ("076", "Latin America & Caribbean"),
    "BFA": ("854", "Sub-Saharan Africa"),
    "BDI": ("108", "Sub-Saharan Africa"),
    "KHM": ("116", "East Asia & Pacific"),
    "CMR": ("120", "Sub-Saharan Africa"),
    "CAN": ("124", "North America"),
    "TCD": ("148", "Sub-Saharan Africa"),
    "CHL": ("152", "Latin America & Caribbean"),
    "CHN": ("156", "East Asia & Pacific"),
    "COL": ("170", "Latin America & Caribbean"),
    "COD": ("180", "Sub-Saharan Africa"),
    "CRI": ("188", "Latin America & Caribbean"),
    "CIV": ("384", "Sub-Saharan Africa"),
    "EGY": ("818", "Middle East & North Africa"),
    "ETH": ("231", "Sub-Saharan Africa"),
    "FIN": ("246", "Europe & Central Asia"),
    "FRA": ("250", "Europe & Central Asia"),
    "DEU": ("276", "Europe & Central Asia"),
    "GHA": ("288", "Sub-Saharan Africa"),
    "GRC": ("300", "Europe & Central Asia"),
    "GTM": ("320", "Latin America & Caribbean"),
    "GIN": ("324", "Sub-Saharan Africa"),
    "HTI": ("332", "Latin America & Caribbean"),
    "HND": ("340", "Latin America & Caribbean"),
    "IND": ("356", "South Asia"),
    "IDN": ("360", "East Asia & Pacific"),
    "IRN": ("364", "Middle East & North Africa"),
    "IRQ": ("368", "Middle East & North Africa"),
    "ITA": ("380", "Europe & Central Asia"),
    "JPN": ("392", "East Asia & Pacific"),
    "JOR": ("400", "Middle East & North Africa"),
    "KEN": ("404", "Sub-Saharan Africa"),
    "KOR": ("410", "East Asia & Pacific"),
    "MDG": ("450", "Sub-Saharan Africa"),
    "MWI": ("454", "Sub-Saharan Africa"),
    "MYS": ("458", "East Asia & Pacific"),
    "MLI": ("466", "Sub-Saharan Africa"),
    "MEX": ("484", "Latin America & Caribbean"),
    "MAR": ("504", "Middle East & North Africa"),
    "MOZ": ("508", "Sub-Saharan Africa"),
    "MMR": ("104", "East Asia & Pacific"),
    "NPL": ("524", "South Asia"),
    "NLD": ("528", "Europe & Central Asia"),
    "NER": ("562", "Sub-Saharan Africa"),
    "NGA": ("566", "Sub-Saharan Africa"),
    "NOR": ("578", "Europe & Central Asia"),
    "PAK": ("586", "South Asia"),
    "PER": ("604", "Latin America & Caribbean"),
    "PHL": ("608", "East Asia & Pacific"),
    "POL": ("616", "Europe & Central Asia"),
    "PRT": ("620", "Europe & Central Asia"),
    "ROU": ("642", "Europe & Central Asia"),
    "RUS": ("643", "Europe & Central Asia"),
    "RWA": ("646", "Sub-Saharan Africa"),
    "SAU": ("682", "Middle East & North Africa"),
    "SEN": ("686", "Sub-Saharan Africa"),
    "ZAF": ("710", "Sub-Saharan Africa"),
    "ESP": ("724", "Europe & Central Asia"),
    "LKA": ("144", "South Asia"),
    "SDN": ("729", "Middle East & North Africa"),
    "SWE": ("752", "Europe & Central Asia"),
    "CHE": ("756", "Europe & Central Asia"),
    "TZA": ("834", "Sub-Saharan Africa"),
    "THA": ("764", "East Asia & Pacific"),
    "TUN": ("788", "Middle East & North Africa"),
    "TUR": ("792", "Europe & Central Asia"),
    "UGA": ("800", "Sub-Saharan Africa"),
    "UKR": ("804", "Europe & Central Asia"),
    "GBR": ("826", "Europe & Central Asia"),
    "USA": ("840", "North America"),
    "VNM": ("704", "East Asia & Pacific"),
    "YEM": ("887", "Middle East & North Africa"),
    "ZMB": ("894", "Sub-Saharan Africa"),
    "ZWE": ("716", "Sub-Saharan Africa"),
}


def classify_entity(name: str, code: Optional[str]) -> str:
    """
    Classify an entity into 'country', 'region', or 'aggregate'.
    OWID datasets frequently include regional aggregates and OWID_* codes.
    """
    clean_code = (code or "").strip().upper()
    clean_name = name.strip().lower()

    if clean_code.startswith("OWID_"):
        if "WRL" in clean_code:
            return "aggregate"
        return "region"

    if not clean_code or len(clean_code) != 3 or not clean_code.isalpha():
        if any(k in clean_name for k in ("income", "world", "total", "oecd", "unicef", "unesco")):
            return "aggregate"
        return "region"

    if any(k in clean_name for k in AGGREGATE_KEYWORDS):
        return "aggregate"

    return "country"


def get_country_geo_metadata(code: Optional[str]) -> Tuple[str, str]:
    if not code:
        return ("000", "Other / Unclassified")
    return COUNTRY_METADATA.get(code.upper(), ("000", "Other / Unclassified"))
