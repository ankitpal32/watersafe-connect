"""Reusable validation utilities for CGWB water-quality and GeoJSON data."""

import math
import re
from datetime import datetime, timezone

MISSING_TOKENS = {
    "",
    "-",
    "--",
    "null",
    "na",
    "n/a",
    "not available",
    "nan",
    "none",
    "nil",
}

QUALIFIER_PATTERN = re.compile(r"^(<|>|<=|>=|bdl|nd)\s*([0-9]+(?:\.[0-9]+)?)?$", re.IGNORECASE)


def is_missing_token(raw: str | None) -> bool:
    if raw is None:
        return True
    return raw.strip().lower() in MISSING_TOKENS


def parse_measurement(parameter: str, raw_value: str | None, unit: str) -> dict:
    """Parse a raw measurement while preserving original text, unit, and qualifiers."""
    original_text = "" if raw_value is None else str(raw_value).strip()

    if is_missing_token(original_text):
        return {
            "parameter": parameter,
            "originalValue": original_text,
            "originalUnit": unit,
            "numericValue": None,
            "numericUnit": unit,
            "qualifier": "",
            "parseStatus": "missing",
        }

    # Check qualifier-prefixed or qualifier-only values (e.g., BDL, ND, <0.01)
    q_match = QUALIFIER_PATTERN.match(original_text)
    if q_match:
        return {
            "parameter": parameter,
            "originalValue": original_text,
            "originalUnit": unit,
            "numericValue": None,
            "numericUnit": unit,
            "qualifier": original_text,
            "parseStatus": "qualifier_only",
        }

    try:
        num = float(original_text)
        if not math.isfinite(num):
            raise ValueError("Non-finite float")
        return {
            "parameter": parameter,
            "originalValue": original_text,
            "originalUnit": unit,
            "numericValue": num,
            "numericUnit": unit,
            "qualifier": "",
            "parseStatus": "valid_numeric",
        }
    except ValueError:
        return {
            "parameter": parameter,
            "originalValue": original_text,
            "originalUnit": unit,
            "numericValue": None,
            "numericUnit": unit,
            "qualifier": "",
            "parseStatus": "invalid",
        }


DATE_FORMATS = (
    "%d-%m-%Y %H:%M",
    "%d-%m-%Y %H:%M:%S",
    "%d-%m-%Y",
    "%Y-%m-%d %H:%M:%S",
    "%Y-%m-%d %H:%M",
    "%Y-%m-%d",
    "%d/%m/%Y",
    "%Y/%m/%d",
    "%d-%b-%Y",
)


def parse_observation_date(
    raw_date: str | None,
    min_year: int = 1961,
    max_year: int = 2025,
) -> dict:
    """Parse an observation date without discarding original text."""
    original = "" if raw_date is None else str(raw_date).strip()
    if is_missing_token(original):
        return {
            "originalDate": original,
            "observationDate": None,
            "year": None,
            "dateStatus": "empty",
        }

    parsed_dt = None
    for fmt in DATE_FORMATS:
        try:
            parsed_dt = datetime.strptime(original, fmt)
            break
        except ValueError:
            continue

    if parsed_dt is None:
        # Try ISO format fallback
        try:
            parsed_dt = datetime.fromisoformat(original.replace("Z", "+00:00"))
        except ValueError:
            return {
                "originalDate": original,
                "observationDate": None,
                "year": None,
                "dateStatus": "invalid_or_ambiguous",
            }

    now_year = datetime.now(timezone.utc).year
    status = "valid"
    if parsed_dt.year > now_year:
        status = "future_date"
    elif parsed_dt.year < min_year or parsed_dt.year > max_year:
        status = "outside_declared_coverage"

    return {
        "originalDate": original,
        "observationDate": parsed_dt.strftime("%Y-%m-%d"),
        "year": parsed_dt.year,
        "dateStatus": status,
    }


def validate_coordinate(lat_raw: str | float | None, lng_raw: str | float | None) -> dict:
    """Validate latitude and longitude numbers and West Bengal / India bounds."""
    lat_str = "" if lat_raw is None else str(lat_raw).strip()
    lng_str = "" if lng_raw is None else str(lng_raw).strip()

    if is_missing_token(lat_str) or is_missing_token(lng_str):
        return {"latitude": None, "longitude": None, "status": "missing"}

    try:
        lat = float(lat_str)
        lng = float(lng_str)
    except ValueError:
        return {"latitude": None, "longitude": None, "status": "invalid_non_numeric"}

    if not (math.isfinite(lat) and math.isfinite(lng)):
        return {"latitude": None, "longitude": None, "status": "invalid_non_finite"}

    if lat < -90 or lat > 90 or lng < -180 or lng > 180 or (lat == 0 and lng == 0):
        return {"latitude": None, "longitude": None, "status": "invalid_range"}

    if not (6.0 <= lat <= 38.0 and 68.0 <= lng <= 98.0):
        return {"latitude": lat, "longitude": lng, "status": "outside_india_bounds"}

    if not (21.3 <= lat <= 27.4 and 85.6 <= lng <= 90.0):
        return {"latitude": lat, "longitude": lng, "status": "outside_wb_bounds"}

    return {"latitude": lat, "longitude": lng, "status": "valid"}


def point_in_ring(lng: float, lat: float, ring: list) -> bool:
    """Ray-casting point-in-polygon test for a GeoJSON [lng, lat] ring."""
    inside = False
    n = len(ring)
    if n < 3:
        return False
    j = n - 1
    for i in range(n):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        intersect = ((yi > lat) != (yj > lat)) and (
            lng < (xj - xi) * (lat - yi) / ((yj - yi) or 1e-15) + xi
        )
        if intersect:
            inside = not inside
        j = i
    return inside


def point_in_geometry(lng: float, lat: float, geometry: dict) -> bool:
    """Check if [lng, lat] lies inside a Polygon or MultiPolygon GeoJSON geometry."""
    gtype = geometry.get("type")
    coords = geometry.get("coordinates", [])
    if gtype == "Polygon":
        if not coords:
            return False
        if not point_in_ring(lng, lat, coords[0]):
            return False
        # Exclude holes
        for hole in coords[1:]:
            if point_in_ring(lng, lat, hole):
                return False
        return True
    if gtype == "MultiPolygon":
        for poly in coords:
            if poly and point_in_ring(lng, lat, poly[0]):
                if not any(point_in_ring(lng, lat, hole) for hole in poly[1:]):
                    return True
        return False
    return False
