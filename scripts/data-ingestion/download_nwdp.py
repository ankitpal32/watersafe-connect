"""Download official NWDP CGWB CSV and boundary archives with verification."""

import argparse
import hashlib
import json
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

RAW_CGWB_PATH = Path("data/raw/cgwb/cgwb_west_bengal_chemical_1961_2025.csv")
RAW_DISTRICTS_ZIP = Path("data/raw/boundaries/districts/district_nwic_geojson.zip")
MANIFEST_PATH = Path("data/metadata/download-status.json")

RESOURCES = {
    "cgwb_chemical_wb": {
        "catalogue_url": "https://nwdp.nwic.gov.in/dataset/ground-water-quality-manual-chemical-parameters-cgwb-f-gfg",
        "resource_url": "https://nwdp.nwic.gov.in/dataset/7bb1e7c7-bcc1-48bb-8bcd-32c19473804a/resource/3e325074-f262-412b-a2bd-9a5bf560551c/download/gwq_chemical_parameter_manual_cgwb_wb_1961_2025.csv",
        "dest": RAW_CGWB_PATH,
        "expected_kind": "csv",
    },
    "district_boundaries": {
        "catalogue_url": "https://nwdp.nwic.gov.in/dataset/district-boundary",
        "resource_url": "https://nwdp.nwic.gov.in/dataset/6c1af675-1dec-4927-882c-c1ba9d73f76b/resource/8d9aa2e9-9806-4f26-a4ac-48ba21e9b96d/download/district_nwic_geojson.zip",
        "dest": RAW_DISTRICTS_ZIP,
        "expected_kind": "zip",
    },
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def looks_like_html(sample: bytes) -> bool:
    head = sample.lstrip()[:256].lower()
    return head.startswith(b"<!doctype html") or head.startswith(b"<html")


def download_file(url: str, dest: Path, expected_kind: str, force: bool = False) -> dict:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and not force:
        size = dest.stat().st_size
        return {
            "status": "already_present",
            "path": str(dest),
            "size_bytes": size,
            "sha256": sha256_file(dest),
        }

    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "WaterSafeConnect-DataIngestion/1.0 (+public-interest-research)"
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            http_status = getattr(resp, "status", 200)
            content_type = resp.headers.get("Content-Type", "")
            first_chunk = resp.read(4096)
            if looks_like_html(first_chunk):
                return {
                    "status": "rejected_html_error_page",
                    "http_status": http_status,
                    "content_type": content_type,
                    "error": "Server returned HTML instead of expected file.",
                }
            if expected_kind == "zip" and not first_chunk.startswith(b"PK"):
                return {
                    "status": "rejected_invalid_zip",
                    "http_status": http_status,
                    "content_type": content_type,
                    "error": "Response does not begin with ZIP magic bytes (PK).",
                }

            tmp_path = dest.with_suffix(dest.suffix + ".part")
            with tmp_path.open("wb") as out:
                out.write(first_chunk)
                while True:
                    chunk = resp.read(65536)
                    if not chunk:
                        break
                    out.write(chunk)
            tmp_path.replace(dest)

        return {
            "status": "downloaded",
            "http_status": http_status,
            "content_type": content_type,
            "path": str(dest),
            "size_bytes": dest.stat().st_size,
            "sha256": sha256_file(dest),
            "downloaded_at": datetime.now(timezone.utc).isoformat(),
        }
    except urllib.error.HTTPError as e:
        return {"status": "http_error", "http_status": e.code, "error": str(e)}
    except urllib.error.URLError as e:
        return {"status": "network_error", "error": str(e.reason)}
    except Exception as e:
        return {"status": "error", "error": str(e)}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Re-download existing files")
    args = parser.parse_args()

    results = {}
    for key, cfg in RESOURCES.items():
        print(f"Fetching {key} from {cfg['resource_url']}...")
        res = download_file(cfg["resource_url"], cfg["dest"], cfg["expected_kind"], force=args.force)
        results[key] = {**cfg, "dest": str(cfg["dest"]), "result": res}
        print(f"  -> {res.get('status')} ({res.get('size_bytes', 'N/A')} bytes)")

    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(results, indent=2), encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
