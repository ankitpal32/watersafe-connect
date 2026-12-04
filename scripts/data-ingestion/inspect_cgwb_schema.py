"""Inspect the raw West Bengal CGWB CSV and generate data/reports/cgwb-schema-report.md."""

import csv
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "data-validation"))
from validation_utils import is_missing_token, parse_measurement, parse_observation_date, validate_coordinate

RAW_CSV = Path("data/raw/cgwb/cgwb_west_bengal_chemical_1961_2025.csv")
REPORT_PATH = Path("data/reports/cgwb-schema-report.md")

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

UNIT_RE = re.compile(r"\(([^)]+)\)")


def extract_unit(col_name: str) -> str:
    m = UNIT_RE.search(col_name)
    return m.group(1).strip() if m else ("pH units" if "pH" in col_name else "Not specified")


def main() -> int:
    if not RAW_CSV.exists():
        print(f"ERROR: Raw CSV not found at {RAW_CSV}")
        return 1

    with RAW_CSV.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        fieldnames = reader.fieldnames or []
        rows = list(reader)

    total_rows = len(rows)
    param_cols = [c for c in fieldnames if c not in META_COLS]

    dates = []
    stations = set()
    districts = Counter()
    blocks = set()
    villages = set()
    coord_valid = 0
    coord_missing = 0
    coord_invalid = 0
    exact_row_hashes = Counter()
    station_date_pairs = Counter()

    missing_freq = {c: 0 for c in fieldnames}
    param_stats = {
        c: {"valid": 0, "missing": 0, "qualifier": 0, "invalid": 0, "unit": extract_unit(c)}
        for c in param_cols
    }

    for row in rows:
        row_sig = tuple(row.get(c, "") for c in fieldnames)
        exact_row_hashes[row_sig] += 1

        for c in fieldnames:
            if is_missing_token(row.get(c)):
                missing_freq[c] += 1

        st = (row.get("Station") or "").strip()
        if st:
            stations.add(st)

        dist = (row.get("District") or "").strip()
        if dist:
            districts[dist] += 1

        blk = (row.get("Block") or "").strip()
        if blk and not is_missing_token(blk):
            blocks.add(blk)

        vil = (row.get("Village") or "").strip()
        if vil and not is_missing_token(vil):
            villages.add(vil)

        d_info = parse_observation_date(row.get("Data Acquisition Time"))
        if d_info["observationDate"]:
            dates.append(d_info["observationDate"])

        if st and d_info["observationDate"]:
            station_date_pairs[(st, d_info["observationDate"])] += 1

        c_info = validate_coordinate(row.get("Latitude"), row.get("Longitude"))
        if c_info["status"] == "valid":
            coord_valid += 1
        elif c_info["status"] == "missing":
            coord_missing += 1
        else:
            coord_invalid += 1

        for c in param_cols:
            parsed = parse_measurement(c, row.get(c), param_stats[c]["unit"])
            st_key = {
                "valid_numeric": "valid",
                "missing": "missing",
                "qualifier_only": "qualifier",
                "invalid": "invalid",
            }[parsed["parseStatus"]]
            param_stats[c][st_key] += 1

    exact_dups = sum(cnt - 1 for cnt in exact_row_hashes.values() if cnt > 1)
    repeated_station_dates = sum(1 for cnt in station_date_pairs.values() if cnt > 1)
    min_date = min(dates) if dates else "Not available"
    max_date = max(dates) if dates else "Not available"

    lines = [
        "# CGWB West Bengal Chemical Dataset – Schema & Inspection Report",
        "",
        f"- **Source File:** `{RAW_CSV}`",
        "- **Encoding Verified:** `UTF-8` (`utf-8-sig`)",
        f"- **Total Columns:** {len(fieldnames)}",
        f"- **Total Rows:** {total_rows}",
        f"- **Observation Date Range:** {min_date} to {max_date}",
        f"- **Unique Station Names:** {len(stations)}",
        f"- **Distinct Districts:** {len(districts)}",
        f"- **Distinct Blocks:** {len(blocks)}",
        f"- **Distinct Villages:** {len(villages)}",
        f"- **Coordinates:** Valid = {coord_valid}, Missing = {coord_missing}, Invalid/Out-of-bounds = {coord_invalid}",
        f"- **Exact Duplicate Rows:** {exact_dups}",
        f"- **Station+Date Pairs Appearing >1 Time:** {repeated_station_dates}",
        "",
        "## Column List & Missing Frequency",
        "",
        "| # | Column Name | Missing Count | Missing % |",
        "| ---: | :--- | ---: | ---: |",
    ]

    for idx, col in enumerate(fieldnames, 1):
        mc = missing_freq[col]
        pct = (mc / total_rows * 100) if total_rows else 0.0
        lines.append(f"| {idx} | `{col}` | {mc} | {pct:.1f}% |")

    lines.extend([
        "",
        "## Water-Quality Parameters & Units",
        "",
        "| Parameter Column | Unit | Valid Numeric | Qualifier Only | Missing | Invalid |",
        "| :--- | :--- | ---: | ---: | ---: | ---: |",
    ])
    for col in param_cols:
        s = param_stats[col]
        lines.append(
            f"| `{col}` | `{s['unit']}` | {s['valid']} | {s['qualifier']} | {s['missing']} | {s['invalid']} |"
        )

    lines.extend([
        "",
        "## District Record Distribution",
        "",
        "| District (Raw CSV) | Observation Rows |",
        "| :--- | ---: |",
    ])
    for dist, cnt in sorted(districts.items()):
        lines.append(f"| {dist} | {cnt} |")

    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Schema report written to {REPORT_PATH} ({total_rows} rows, {len(fieldnames)} cols)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
