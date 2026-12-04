"""Ingest, clean, validate, and normalise the official CGWB West Bengal chemical CSV."""

import csv
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "data-validation"))
from validation_utils import (
    is_missing_token,
    parse_measurement,
    parse_observation_date,
    point_in_geometry,
    validate_coordinate,
)

RAW_CSV = Path("data/raw/cgwb/cgwb_west_bengal_chemical_1961_2025.csv")
DOWNLOAD_STATUS = Path("data/metadata/download-status.json")
WB_BOUNDARIES = Path("data/processed/boundaries/west-bengal-districts.geojson")

OUT_RECORDS = Path("data/processed/cgwb/west-bengal-chemical-records.json")
OUT_STATIONS_GEOJSON = Path("data/processed/cgwb/west-bengal-monitoring-stations.geojson")
OUT_DISTRICT_SUMMARY = Path("data/processed/cgwb/west-bengal-district-summary.json")
OUT_MANIFEST = Path("data/metadata/source-manifest.json")
OUT_VALIDATION_REPORT = Path("data/reports/cgwb-data-validation-report.md")
OUT_IMPORT_SUMMARY = Path("data/reports/import-summary.json")

OUT_FRONTEND_STATIONS = Path("frontend/public/data/cgwb-monitoring-stations.geojson")
OUT_FRONTEND_SUMMARY = Path("frontend/public/data/cgwb-district-summary.json")

SCRIPT_VERSION = "1.0.0"
RESOURCE_URL = "https://nwdp.nwic.gov.in/dataset/7bb1e7c7-bcc1-48bb-8bcd-32c19473804a/resource/3e325074-f262-412b-a2bd-9a5bf560551c/download/gwq_chemical_parameter_manual_cgwb_wb_1961_2025.csv"
CATALOGUE_URL = "https://nwdp.nwic.gov.in/dataset/ground-water-quality-manual-chemical-parameters-cgwb-f-gfg"

META_COLS = {
    "SlNo",
    "Station",
    "Agency",
    "State LGD Code",
    "State",
    "District LGD Code",
    "District",
    "Tehsil",
    "Block",
    "Village",
    "River",
    "Basin",
    "Tributary",
    "Subtributary",
    "SubSubtributary",
    "Local River",
    "Latitude",
    "Longitude",
    "Data Acquisition Time",
}

KEY_FRONTEND_PARAMS = {
    "Potential of Hydrogen (pH)",
    "Electric Conductivity (μS/cm)",
    "Total Dissolved Solids (mg/L)",
    "Chloride (mg/L)",
    "Sulphate (mg/L)",
    "Total Hardness (mgCaCO3/L)",
    "Iron(mg/L)",
    "Arsenic (mg/L)",
    "Fluoride (mg/L)",
    "Nitrate N (mgN/L)",
}

UNIT_RE = re.compile(r"\(([^)]+)\)")


def extract_unit(col_name: str) -> str:
    m = UNIT_RE.search(col_name)
    return m.group(1).strip() if m else ("pH" if "pH" in col_name else "Not specified")


def clean_str(val: str | None) -> str:
    if is_missing_token(val):
        return ""
    return str(val).strip()


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    if not RAW_CSV.exists():
        print(f"ERROR: Raw CSV not found at {RAW_CSV}")
        return 1

    boundaries_by_dtcode = {}
    if WB_BOUNDARIES.exists():
        b_fc = json.loads(WB_BOUNDARIES.read_text(encoding="utf-8"))
        for feat in b_fc.get("features", []):
            dt = str((feat.get("properties") or {}).get("dtcode", "")).strip()
            if dt:
                boundaries_by_dtcode[dt] = feat

    with RAW_CSV.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        fieldnames = reader.fieldnames or []
        rows = list(reader)

    param_cols = [c for c in fieldnames if c not in META_COLS]
    param_units = {c: extract_unit(c) for c in param_cols}

    normalised_records = []
    stations_map = {}
    station_coords_seen = defaultdict(set)
    district_stats = defaultdict(
        lambda: {
            "districtCode": "",
            "rawDistrictNames": set(),
            "totalRecords": 0,
            "stations": set(),
            "validCoordinates": 0,
            "dates": [],
            "parameterValidCounts": Counter(),
            "parameterMissingCounts": Counter(),
        }
    )

    coord_counts = Counter()
    date_counts = Counter()
    lgd_match_counts = Counter()
    pip_counts = Counter()
    param_completeness = {
        c: {"unit": param_units[c], "valid_numeric": 0, "qualifier_only": 0, "missing": 0, "invalid": 0}
        for c in param_cols
    }
    row_hashes = Counter()
    station_date_counter = Counter()
    all_dates = []

    for idx, row in enumerate(rows, 1):
        row_sig = hashlib.sha256(
            "|".join(str(row.get(c, "")) for c in fieldnames).encode("utf-8")
        ).hexdigest()
        row_hashes[row_sig] += 1

        slno = clean_str(row.get("SlNo"))
        station_name = clean_str(row.get("Station"))
        agency = clean_str(row.get("Agency")) or "CGWB"
        district = clean_str(row.get("District"))
        district_code = clean_str(row.get("District LGD Code"))
        block = clean_str(row.get("Block"))
        village = clean_str(row.get("Village"))

        coord_res = validate_coordinate(row.get("Latitude"), row.get("Longitude"))
        coord_counts[coord_res["status"]] += 1

        date_res = parse_observation_date(row.get("Data Acquisition Time"))
        date_counts[date_res["dateStatus"]] += 1
        if date_res["observationDate"]:
            all_dates.append(date_res["observationDate"])

        # LGD code matching against West Bengal district GeoJSON
        matched_boundary = boundaries_by_dtcode.get(district_code)
        if matched_boundary:
            lgd_match_counts["exact_lgd_code_match"] += 1
            canonical_district = matched_boundary["properties"].get("district", district)
            if coord_res["status"] == "valid":
                inside = point_in_geometry(
                    coord_res["longitude"], coord_res["latitude"], matched_boundary["geometry"]
                )
                pip_counts["inside_matched_district" if inside else "outside_matched_district"] += 1
            else:
                pip_counts["not_checked_invalid_coord"] += 1
        else:
            lgd_match_counts["unmatched_lgd_code"] += 1
            canonical_district = district
            pip_counts["unmatched_district_boundary"] += 1

        measurements = []
        for col in param_cols:
            m = parse_measurement(col, row.get(col), param_units[col])
            param_completeness[col][m["parseStatus"]] += 1
            if m["parseStatus"] != "missing":
                measurements.append(m)

        # Stable station key using LGD district code + station name
        station_key = f"CGWB-WB-{district_code or 'UNK'}-{re.sub(r'[^A-Z0-9]+', '_', station_name.upper()).strip('_')}"
        if station_name and date_res["observationDate"]:
            station_date_counter[(station_key, date_res["observationDate"])] += 1

        if coord_res["status"] == "valid":
            station_coords_seen[station_key].add((round(coord_res["latitude"], 5), round(coord_res["longitude"], 5)))

        record = {
            "recordId": f"CGWB-WB-REC-{slno or idx}",
            "sourceAgency": agency,
            "recordType": "groundwater_monitoring_observation",
            "stationId": station_key,
            "stationName": station_name,
            "district": canonical_district,
            "rawDistrict": district,
            "districtCode": district_code,
            "block": block,
            "village": village,
            "latitude": coord_res["latitude"],
            "longitude": coord_res["longitude"],
            "coordinateStatus": coord_res["status"],
            "observationDate": date_res["observationDate"],
            "originalDate": date_res["originalDate"],
            "dateStatus": date_res["dateStatus"],
            "measurements": measurements,
            "sourceDataset": "Ground Water Quality (Manual - Chemical Parameters), CGWB, West Bengal",
            "sourceResourceUrl": RESOURCE_URL,
            "verificationType": "official_published_dataset",
            "processingStatus": "validated" if coord_res["status"] == "valid" and date_res["observationDate"] else "flagged",
        }
        normalised_records.append(record)

        # District summary aggregation
        d_key = district_code or canonical_district or "UNKNOWN"
        ds = district_stats[d_key]
        ds["districtCode"] = district_code
        ds["canonicalDistrict"] = canonical_district
        if district:
            ds["rawDistrictNames"].add(district)
        ds["totalRecords"] += 1
        ds["stations"].add(station_key)
        if coord_res["status"] == "valid":
            ds["validCoordinates"] += 1
        if date_res["observationDate"]:
            ds["dates"].append(date_res["observationDate"])
        for col in param_cols:
            m = parse_measurement(col, row.get(col), param_units[col])
            if m["parseStatus"] == "valid_numeric":
                ds["parameterValidCounts"][col] += 1
            elif m["parseStatus"] == "missing":
                ds["parameterMissingCounts"][col] += 1

        # Station aggregation (only valid coordinates)
        if coord_res["status"] == "valid":
            if station_key not in stations_map:
                stations_map[station_key] = {
                    "stationId": station_key,
                    "stationName": station_name,
                    "agency": agency,
                    "recordType": "CGWB_GROUNDWATER_MONITORING_STATION",
                    "district": canonical_district,
                    "districtCode": district_code,
                    "block": block,
                    "village": village,
                    "latitude": coord_res["latitude"],
                    "longitude": coord_res["longitude"],
                    "originalDataSource": "Central Ground Water Board (NWDP)",
                    "observations": [],
                }
            compact_measurements = [
                {
                    "parameter": m["parameter"],
                    "value": m["numericValue"],
                    "originalValue": m["originalValue"],
                    "unit": m["originalUnit"],
                }
                for m in measurements
                if m["parameter"] in KEY_FRONTEND_PARAMS and m["parseStatus"] == "valid_numeric"
            ]
            stations_map[station_key]["observations"].append(
                {
                    "recordId": record["recordId"],
                    "observationDate": date_res["observationDate"],
                    "originalDate": date_res["originalDate"],
                    "measurements": compact_measurements,
                }
            )

    # Sort each station's observations chronologically (newest first)
    conflicting_coord_stations = [
        k for k, coords in station_coords_seen.items() if len(coords) > 1
    ]

    station_features = []
    for st in stations_map.values():
        st["observations"].sort(key=lambda o: o["observationDate"] or "", reverse=True)
        obs_dates = [o["observationDate"] for o in st["observations"] if o["observationDate"]]
        props = {
            "stationId": st["stationId"],
            "stationName": st["stationName"],
            "agency": st["agency"],
            "recordType": st["recordType"],
            "district": st["district"],
            "districtCode": st["districtCode"],
            "block": st["block"],
            "village": st["village"],
            "latitude": st["latitude"],
            "longitude": st["longitude"],
            "observationCount": len(st["observations"]),
            "latestObservationDate": obs_dates[0] if obs_dates else None,
            "earliestObservationDate": obs_dates[-1] if obs_dates else None,
            "hasCoordinateConflict": st["stationId"] in conflicting_coord_stations,
            "originalDataSource": st["originalDataSource"],
            "observations": st["observations"],
        }
        station_features.append(
            {
                "type": "Feature",
                "properties": props,
                "geometry": {
                    "type": "Point",
                    "coordinates": [st["longitude"], st["latitude"]],
                },
            }
        )

    stations_fc = {
        "type": "FeatureCollection",
        "name": "cgwb_west_bengal_monitoring_stations",
        "features": station_features,
    }

    district_summary_list = []
    for d_key, ds in sorted(district_stats.items(), key=lambda x: x[1].get("canonicalDistrict", "")):
        dates = ds["dates"]
        district_summary_list.append(
            {
                "districtCode": ds["districtCode"],
                "district": ds["canonicalDistrict"],
                "rawDistrictNames": sorted(ds["rawDistrictNames"]),
                "totalRecords": ds["totalRecords"],
                "distinctStations": len(ds["stations"]),
                "validCoordinates": ds["validCoordinates"],
                "earliestObservationDate": min(dates) if dates else None,
                "latestObservationDate": max(dates) if dates else None,
                "parameterValidCounts": dict(ds["parameterValidCounts"]),
                "parameterMissingCounts": dict(ds["parameterMissingCounts"]),
            }
        )

    # Write processed outputs
    OUT_RECORDS.parent.mkdir(parents=True, exist_ok=True)
    OUT_RECORDS.write_text(json.dumps(normalised_records, ensure_ascii=False), encoding="utf-8")
    OUT_STATIONS_GEOJSON.write_text(json.dumps(stations_fc, ensure_ascii=False), encoding="utf-8")
    OUT_DISTRICT_SUMMARY.write_text(
        json.dumps(district_summary_list, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    # Frontend static assets
    OUT_FRONTEND_STATIONS.parent.mkdir(parents=True, exist_ok=True)
    OUT_FRONTEND_STATIONS.write_text(json.dumps(stations_fc, ensure_ascii=False), encoding="utf-8")
    OUT_FRONTEND_SUMMARY.write_text(
        json.dumps(district_summary_list, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    # Manifest & Reports
    dl_meta = {}
    if DOWNLOAD_STATUS.exists():
        dl_meta = json.loads(DOWNLOAD_STATUS.read_text(encoding="utf-8"))

    csv_hash = sha256_file(RAW_CSV)
    now_iso = datetime.now(timezone.utc).isoformat()
    min_obs = min(all_dates) if all_dates else "Not available"
    max_obs = max(all_dates) if all_dates else "Not available"

    manifest = {
        "generatedAt": now_iso,
        "processingScriptVersion": SCRIPT_VERSION,
        "datasets": [
            {
                "datasetName": "Ground Water Quality (Manual - Chemical Parameters), CGWB, West Bengal",
                "originalPublisher": "Central Ground Water Board (CGWB)",
                "hostingPortal": "National Water Data Portal (NWDP / NWIC)",
                "catalogueUrl": CATALOGUE_URL,
                "resourceUrl": RESOURCE_URL,
                "resourceId": "3e325074-f262-412b-a2bd-9a5bf560551c",
                "claimedCoverage": "1961 - 2025",
                "actualObservationDateRange": f"{min_obs} to {max_obs}",
                "catalogueUpdateDate": "2026-12-03T00:23:39.796181",
                "resourceUpdateDate": "2026-01-24",
                "downloadTimestamp": dl_meta.get("cgwb_chemical_wb", {}).get("result", {}).get("downloaded_at", "Not available"),
                "fileHashSha256": csv_hash,
                "originalFilename": "gwq_chemical_parameter_manual_cgwb_wb_1961_2025.csv",
                "fileFormat": "CSV (UTF-8)",
                "licenceLabel": "Other (Open)",
                "attribution": "Source: Central Ground Water Board, National Water Data Portal.",
            },
            {
                "datasetName": "District Boundary (NWIC GeoJSON)",
                "originalPublisher": "Geological Survey of India / Survey of India (SOI)",
                "hostingPortal": "National Water Data Portal (NWDP / NWIC)",
                "catalogueUrl": "https://nwdp.nwic.gov.in/dataset/district-boundary",
                "resourceUrl": "https://nwdp.nwic.gov.in/dataset/6c1af675-1dec-4927-882c-c1ba9d73f76b/resource/8d9aa2e9-9806-4f26-a4ac-48ba21e9b96d/download/district_nwic_geojson.zip",
                "resourceId": "8d9aa2e9-9806-4f26-a4ac-48ba21e9b96d",
                "catalogueUpdateDate": "2025-05-05T07:23:41.336587",
                "resourceUpdateDate": "2025-05-01T10:26:00.461203",
                "downloadTimestamp": dl_meta.get("district_boundaries", {}).get("result", {}).get("downloaded_at", "Not available"),
                "fileHashSha256": dl_meta.get("district_boundaries", {}).get("result", {}).get("sha256", "Not available"),
                "originalFilename": "district_nwic_geojson.zip",
                "fileFormat": "GeoJSON (ZIP archive)",
                "licenceLabel": "Other (Open)",
                "attribution": "Geological Survey of India / Survey of India (via NWDP).",
            },
        ],
    }
    OUT_MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    OUT_MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    exact_dups = sum(cnt - 1 for cnt in row_hashes.values() if cnt > 1)
    repeated_station_dates = sum(1 for cnt in station_date_counter.values() if cnt > 1)

    import_summary = {
        "processedAt": now_iso,
        "totalRows": len(rows),
        "distinctMonitoringStations": len(station_features),
        "observationDateRange": {"min": min_obs, "max": max_obs},
        "coordinates": dict(coord_counts),
        "dates": dict(date_counts),
        "lgdMatching": dict(lgd_match_counts),
        "pointInPolygon": dict(pip_counts),
        "exactDuplicateRows": exact_dups,
        "repeatedStationDatePairs": repeated_station_dates,
        "stationsWithCoordinateConflict": len(conflicting_coord_stations),
        "parameterCompleteness": param_completeness,
    }
    OUT_IMPORT_SUMMARY.parent.mkdir(parents=True, exist_ok=True)
    OUT_IMPORT_SUMMARY.write_text(json.dumps(import_summary, indent=2, ensure_ascii=False), encoding="utf-8")

    report_lines = [
        "# CGWB West Bengal Data Validation Report",
        "",
        f"- **Processed At:** {now_iso}",
        f"- **Raw File:** `{RAW_CSV}` ({RAW_CSV.stat().st_size:,} bytes, SHA-256: `{csv_hash}`)",
        f"- **Total Records:** {len(rows)}",
        f"- **Distinct Monitoring Stations (`CGWB_GROUNDWATER_MONITORING_STATION`):** {len(station_features)}",
        f"- **Actual Observation Date Range:** {min_obs} to {max_obs} (Catalogue label: 1961–2025)",
        f"- **Coordinates:** {dict(coord_counts)}",
        f"- **Date Parsing:** {dict(date_counts)}",
        f"- **LGD District Code Matching:** {dict(lgd_match_counts)}",
        f"- **Point-in-Polygon vs. Matched District Boundary:** {dict(pip_counts)}",
        f"- **Exact Duplicate Rows:** {exact_dups}",
        f"- **Repeated Station+Date Pairs:** {repeated_station_dates}",
        f"- **Stations with Conflicting Coordinates Across Years:** {len(conflicting_coord_stations)}",
        "",
        "## Outputs Generated",
        "",
        f"- `{OUT_RECORDS}` ({OUT_RECORDS.stat().st_size:,} bytes)",
        f"- `{OUT_STATIONS_GEOJSON}` ({OUT_STATIONS_GEOJSON.stat().st_size:,} bytes)",
        f"- `{OUT_DISTRICT_SUMMARY}` ({OUT_DISTRICT_SUMMARY.stat().st_size:,} bytes)",
        f"- `{OUT_FRONTEND_STATIONS}` ({OUT_FRONTEND_STATIONS.stat().st_size:,} bytes)",
        f"- `{OUT_FRONTEND_SUMMARY}` ({OUT_FRONTEND_SUMMARY.stat().st_size:,} bytes)",
    ]
    OUT_VALIDATION_REPORT.write_text("\n".join(report_lines) + "\n", encoding="utf-8")

    print(
        f"Imported {len(rows)} records across {len(station_features)} CGWB monitoring stations "
        f"({min_obs} to {max_obs})."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
