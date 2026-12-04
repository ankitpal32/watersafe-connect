"""Extract, reproject (EPSG:7755 -> EPSG:4326), validate, and simplify WB district boundaries."""

import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "data-validation"))
from validation_utils import validate_coordinate

RAW_GEOJSON = Path("data/raw/boundaries/districts/district_nwic.GeoJSON")
OUT_PROCESSED = Path("data/processed/boundaries/west-bengal-districts.geojson")
OUT_FRONTEND = Path("frontend/public/data/west-bengal-districts.geojson")
REPORT_PATH = Path("data/reports/geo-validation-report.md")

SIMPLIFY_TOLERANCE_DEG = 0.002

# EPSG:7755 (WGS 84 / India NSF LCC) parameters
_A = 6378137.0
_F = 1.0 / 298.257223563
_E = math.sqrt(2.0 * _F - _F * _F)
_E2 = _E * _E
_PHI1 = math.radians(12.47294444444444)
_PHI2 = math.radians(35.17280555555556)
_PHI0 = math.radians(24.0)
_LAM0 = math.radians(80.0)
_E0 = 4000000.0
_N0 = 4000000.0


def _lcc_m(phi: float) -> float:
    return math.cos(phi) / math.sqrt(1.0 - _E2 * math.sin(phi) ** 2)


def _lcc_t(phi: float) -> float:
    return math.tan(math.pi / 4.0 - phi / 2.0) / (
        (1.0 - _E * math.sin(phi)) / (1.0 + _E * math.sin(phi))
    ) ** (_E / 2.0)


_LCC_N = (math.log(_lcc_m(_PHI1)) - math.log(_lcc_m(_PHI2))) / (
    math.log(_lcc_t(_PHI1)) - math.log(_lcc_t(_PHI2))
)
_LCC_F = _lcc_m(_PHI1) / (_LCC_N * _lcc_t(_PHI1) ** _LCC_N)
_LCC_RHO0 = _A * _LCC_F * (_lcc_t(_PHI0) ** _LCC_N)


def reproject_7755_to_4326(x: float, y: float) -> list[float]:
    """Convert EPSG:7755 (x, y meters) to EPSG:4326 [longitude, latitude] degrees."""
    dx = x - _E0
    dy = _LCC_RHO0 - (y - _N0)
    rho = math.copysign(math.hypot(dx, dy), _LCC_N)
    t_val = (rho / (_A * _LCC_F)) ** (1.0 / _LCC_N)
    theta = math.atan2(dx, dy)
    lam = _LAM0 + theta / _LCC_N
    phi = math.pi / 2.0 - 2.0 * math.atan(t_val)
    for _ in range(8):
        phi = math.pi / 2.0 - 2.0 * math.atan(
            t_val * ((1.0 - _E * math.sin(phi)) / (1.0 + _E * math.sin(phi))) ** (_E / 2.0)
        )
    return [round(math.degrees(lam), 6), round(math.degrees(phi), 6)]


def reproject_geometry(geometry: dict, needs_reprojection: bool) -> dict:
    if not needs_reprojection:
        return geometry
    gtype = geometry.get("type")
    coords = geometry.get("coordinates", [])
    if gtype == "Polygon":
        return {
            "type": "Polygon",
            "coordinates": [
                [reproject_7755_to_4326(pt[0], pt[1]) for pt in ring] for ring in coords
            ],
        }
    if gtype == "MultiPolygon":
        return {
            "type": "MultiPolygon",
            "coordinates": [
                [[reproject_7755_to_4326(pt[0], pt[1]) for pt in ring] for ring in poly]
                for poly in coords
            ],
        }
    return geometry


def perp_distance(pt: list, start: list, end: list) -> float:
    x0, y0 = pt[0], pt[1]
    x1, y1 = start[0], start[1]
    x2, y2 = end[0], end[1]
    dx = x2 - x1
    dy = y2 - y1
    if dx == 0 and dy == 0:
        return math.hypot(x0 - x1, y0 - y1)
    return abs(dy * x0 - dx * y0 + x2 * y1 - y2 * x1) / math.hypot(dx, dy)


def douglas_peucker(points: list, tolerance: float) -> list:
    if len(points) <= 2:
        return points
    max_dist = 0.0
    index = 0
    for i in range(1, len(points) - 1):
        d = perp_distance(points[i], points[0], points[-1])
        if d > max_dist:
            max_dist = d
            index = i
    if max_dist > tolerance:
        left = douglas_peucker(points[: index + 1], tolerance)
        right = douglas_peucker(points[index:], tolerance)
        return left[:-1] + right
    return [points[0], points[-1]]


def simplify_ring(ring: list, tolerance: float) -> list:
    if len(ring) <= 6:
        return ring
    simplified = douglas_peucker(ring, tolerance)
    if len(simplified) < 4:
        return ring
    if simplified[0] != simplified[-1]:
        simplified.append(simplified[0])
    return [[round(c[0], 5), round(c[1], 5)] for c in simplified]


def simplify_geometry(geometry: dict, tolerance: float) -> dict:
    gtype = geometry.get("type")
    coords = geometry.get("coordinates", [])
    if gtype == "Polygon":
        return {
            "type": "Polygon",
            "coordinates": [simplify_ring(ring, tolerance) for ring in coords],
        }
    if gtype == "MultiPolygon":
        return {
            "type": "MultiPolygon",
            "coordinates": [
                [simplify_ring(ring, tolerance) for ring in poly] for poly in coords
            ],
        }
    return geometry


def validate_ring(ring: list) -> bool:
    if not isinstance(ring, list) or len(ring) < 4:
        return False
    for pt in ring:
        if not isinstance(pt, list) or len(pt) < 2:
            return False
        res = validate_coordinate(pt[1], pt[0])
        if res["status"] not in ("valid", "outside_wb_bounds"):
            return False
    return True


def validate_geometry(geometry: dict) -> bool:
    if not isinstance(geometry, dict):
        return False
    gtype = geometry.get("type")
    coords = geometry.get("coordinates")
    if gtype == "Polygon" and isinstance(coords, list) and coords:
        return all(validate_ring(r) for r in coords)
    if gtype == "MultiPolygon" and isinstance(coords, list) and coords:
        return all(isinstance(p, list) and p and all(validate_ring(r) for r in p) for p in coords)
    return False


def main() -> int:
    if not RAW_GEOJSON.exists():
        print(f"ERROR: Raw GeoJSON not found at {RAW_GEOJSON}")
        return 1

    with RAW_GEOJSON.open("r", encoding="utf-8") as f:
        raw_fc = json.load(f)

    crs_name = str((raw_fc.get("crs") or {}).get("properties", {}).get("name", ""))
    needs_reprojection = "7755" in crs_name

    all_features = raw_fc.get("features", [])
    wb_features = []
    invalid_count = 0
    seen_dtcodes = set()
    duplicate_dtcodes = []

    for feat in all_features:
        props = feat.get("properties") or {}
        if str(props.get("stcode", "")).strip() == "19" or str(props.get("state", "")).strip().upper() == "WB":
            geom = reproject_geometry(feat.get("geometry"), needs_reprojection)
            if not validate_geometry(geom):
                invalid_count += 1
                continue
            dtcode = str(props.get("dtcode", "")).strip()
            if dtcode in seen_dtcodes:
                duplicate_dtcodes.append(dtcode)
            seen_dtcodes.add(dtcode)
            wb_features.append({
                "type": "Feature",
                "properties": props,
                "geometry": geom,
            })

    processed_fc = {
        "type": "FeatureCollection",
        "name": "west_bengal_districts_nwic_epsg4326",
        "features": wb_features,
    }
    OUT_PROCESSED.parent.mkdir(parents=True, exist_ok=True)
    OUT_PROCESSED.write_text(json.dumps(processed_fc, ensure_ascii=False), encoding="utf-8")

    simplified_features = [
        {
            "type": "Feature",
            "properties": {
                "district": f["properties"].get("district"),
                "dtcode": str(f["properties"].get("dtcode", "")),
                "stcode": str(f["properties"].get("stcode", "")),
                "state_name": f["properties"].get("state_name"),
                "src_agency": f["properties"].get("src_agency"),
            },
            "geometry": simplify_geometry(f["geometry"], SIMPLIFY_TOLERANCE_DEG),
        }
        for f in wb_features
    ]
    frontend_fc = {
        "type": "FeatureCollection",
        "name": "west_bengal_districts_simplified",
        "features": simplified_features,
    }
    OUT_FRONTEND.parent.mkdir(parents=True, exist_ok=True)
    OUT_FRONTEND.write_text(json.dumps(frontend_fc, ensure_ascii=False), encoding="utf-8")

    lines = [
        "# West Bengal Geographic Boundary Validation Report",
        "",
        "- **Source Archive:** `data/raw/boundaries/districts/district_nwic_geojson.zip`",
        f"- **Extracted File:** `{RAW_GEOJSON}`",
        f"- **Source CRS Detected:** `{crs_name}` -> Reprojected to `EPSG:4326` (WGS 84 `[longitude, latitude]`)",
        "- **Catalogue Publisher / Author:** Geological Survey of India (via National Water Data Portal)",
        "- **Source Agency Property:** Survey of India (SOI)",
        f"- **Total India Features in Raw File:** {len(all_features)}",
        f"- **Extracted West Bengal District Features (`stcode=19`):** {len(wb_features)}",
        f"- **Invalid Geometries Rejected:** {invalid_count}",
        "- **Duplicate District Codes:** " + (str(duplicate_dtcodes) if duplicate_dtcodes else "None (0)"),
        f"- **Full-Precision Output:** `{OUT_PROCESSED}` ({OUT_PROCESSED.stat().st_size:,} bytes)",
        f"- **Frontend Simplified Derivative:** `{OUT_FRONTEND}` ({OUT_FRONTEND.stat().st_size:,} bytes, Douglas-Peucker tolerance = `{SIMPLIFY_TOLERANCE_DEG}` deg)",
        "",
        "## Extracted West Bengal Districts",
        "",
        "| `dtcode` (LGD) | District Property |",
        "| :--- | :--- |",
    ]
    for f in sorted(wb_features, key=lambda x: str(x["properties"].get("district", ""))):
        p = f["properties"]
        lines.append(f"| `{p.get('dtcode')}` | {p.get('district')} |")

    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(
        f"Processed {len(wb_features)} WB districts -> {OUT_PROCESSED} ({OUT_PROCESSED.stat().st_size:,} bytes) & {OUT_FRONTEND} ({OUT_FRONTEND.stat().st_size:,} bytes)"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
