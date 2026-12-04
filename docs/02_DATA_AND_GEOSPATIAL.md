# 02 — Data Integration and Geospatial Audit

**Last Updated:** 2026-12-04  
**Related Reports:** [01_PROJECT_AUDIT.md](./01_PROJECT_AUDIT.md) | [03_BACKEND_SECURITY_AND_FEATURES.md](./03_BACKEND_SECURITY_AND_FEATURES.md) | [04_TESTING_REPAIRS_AND_PILOT_READINESS.md](./04_TESTING_REPAIRS_AND_PILOT_READINESS.md)

## Table of Contents
1. [Database Data Availability (`WaterSafe_Connect`)](#1-database-data-availability-watersafe_connect)
2. [CGWB & NWIC Groundwater Datasets](#2-cgwb--nwic-groundwater-datasets)
3. [WB PHED Drinking-Water Records & API Availability](#3-wb-phed-drinking-water-records--api-availability)
4. [WB PHED & NABL Laboratory Directory](#4-wb-phed--nabl-laboratory-directory)
5. [Map Layers & Geospatial Validation](#5-map-layers--geospatial-validation)
6. [Remaining Data Gaps](#6-remaining-data-gaps)

---

## 1. Database Data Availability (`WaterSafe_Connect`)

| Category | Collection(s) | Live Count | Status |
|---|---|---|---|
| **CGWB / NWIC Monitoring Stations** | `groundwaterstations`, `groundwaterobservations` | **`3,745` stations / `11,462` observations** | **Connected** |
| **Water-Testing Laboratories** | `laboratories` | **`216`** (**`22`** NABL-accredited, **`194`** government-recognized) | **Connected (No GPS)** |
| **Public Drinking-Water Sources** | `watersources` | **`0`** | **Source not connected** |
| **Water-Quality Standards** | `waterqualitystandards` | **`11`** (BIS IS 10500:2012 Amd 1 & WHO) | **Seeded** |
| **Official Resources** | `officialresources` | **`4`** (JJM WQMIS, JJM Manual, BIS, NABL) | **Seeded** |

---

## 2. CGWB & NWIC Groundwater Datasets

1. **NWDP CGWB Chemical Parameters CSV (`2000–2021`):**
   - **URL:** `https://nwdp.nwic.gov.in/dataset/ground-water-quality-manual-chemical-parameters-cgwb-f-gfg`
   - **Provenance:** `1,685,713` bytes, SHA-256 `b9391d728463f9f05543f6177d2dcb65962e2d2b7899d2ace2e3998a117213ba`.
   - **Imported (`importCgwb.js`):** **`1,507`** stations (`90` in Nadia), **`7,570`** observations (`2000-05-25` to `2021-05-30`), `0` duplicate `sourceRowHash`, `0` invalid coordinates, `111` missing `block`, `78` flagged `hasCoordinateConflict: true`, `0` valid Fluoride/Nitrate rows.
2. **NWDP / NWIC West Bengal Ground Water Quality Manual `2024` CSV:**
   - **URL:** `https://nwdp.nwic.gov.in/dataset/7c69b8d0-9bb9-47c9-b4a8-65088212e5e8/resource/474a7add-7858-48b0-a3c8-0584f76e492f/download/west_bengal_gwq_2024.csv`
   - **Note on `https://cgwb.gov.in/en/ground-water-quality`:** Returned `SSL: CERTIFICATE_VERIFY_FAILED (unable to get local issuer certificate)`; official 2024 CSV was obtained from NWDP/NWIC.
   - **Provenance:** `data/raw/west_bengal_gwq_2024.csv` (`733,352` bytes, `4,304` rows, SHA-256 `470fe6f9737ca3a1f343b2e631029569e00002997d270e1ca6ab97d67662456c`).
   - **Imported (`importCgwb2024.js`):** **`3,892`** valid observations across **`2,238`** station entries; **`412`** rows rejected for invalid or out-of-West-Bengal coordinates.

> **Scientific Distinction:** CGWB monitoring stations are strictly separated from `watersources` and never labeled as safe public drinking-water sources.

---

## 3. WB PHED Drinking-Water Records & API Availability

- **Portals Investigated:**
  - `https://analytics.wbphed.gov.in/` -> `URLError: SSL: CERTIFICATE_VERIFY_FAILED (self-signed certificate in certificate chain)`.
  - `https://wqdash.wbphed.gov.in/routine/graphical` -> `TimeoutError: The read operation timed out`.
- **Result:** Neither portal exposes an accessible public CSV/JSON API. **`0`** `WaterSource` records are imported (`Source not connected`).
- **Admin Import Workflow:** Implemented `POST /api/v1/admin/import/sources` and the **CGWB & Data Sources** import form in `AdminDashboardPage.jsx`, validating `district`, `sourceId`, duplicate IDs, and optional `latitude`/`longitude` without inventing GPS coordinates.

---

## 4. WB PHED & NABL Laboratory Directory

- **Source URL:** `https://maps.wbphed.gov.in/house_hold-2020/nabl-laboratory-list` (`200 OK`) & official export `https://maps.wbphed.gov.in/house_hold-2020/public_controllers/getlabnabldownload?` (`13,879` bytes `.xlsx`, SHA-256 `184fa7123603a987b583e3737d8b62fce3d0fc705a70e792457372cbca6bfda9`). Secondary NABL site: `https://nabl-india.org/`.
- **PHED Laboratory Map Investigation (`https://maps.wbphed.gov.in/laboratory/`):** HTML page loads (`200 OK`, OpenLayers `poilab`), but its backend data endpoints (`internal/get_labpoints.php`, `internal/get_popup_info_lab.php`) currently return `"Server not connect"` and `internal/get_laboratory.php` returns an empty `<option>` list.
- **Imported (`importPhedLabs.js`):** **`216`** `Laboratory` records (**`22`** `nabl_accredited`, **`194`** `government_recognition` — strictly distinguished). All `216` omit `location.coordinates` and are marked `locationStatus: LOCATION_UNVERIFIED`.

---

## 5. Map Layers & Geospatial Validation

- **Three Independent Layers (`MapExplorer.jsx`, `mapDataService.js`, `WaterMap.jsx`):**
  1. **Public Drinking-Water Sources (`SourceMarker`):** Queries `/api/v1/sources?limit=200` (`0` records; `publicSources.js` is `[]`).
  2. **CGWB Monitoring Stations (`MonitoringStationMarker`):** Queries `/api/v1/groundwater/stations?limit=5000` (`3,745` validated stations).
  3. **Water-Testing Laboratories (`LaboratoryMarker`):** Queries `/api/v1/laboratories?limit=500`; `validateLaboratory()` filters out records without verified coordinates (`0` unverified markers created for the `216` PHED labs).
- **District Boundaries:** `23` NWIC West Bengal polygons reprojected `EPSG:7755` -> `EPSG:4326` (`0` invalid geometries).
- **Coordinate Bounds:** Enforces `lat` in `[-90, 90]`, `lng` in `[-180, 180]`, and West Bengal bounds (`21.4–27.5°N`, `85.5–90.0°E`); preserves OpenStreetMap attribution.

---

## 6. Remaining Data Gaps

1. Public PHED source-level test records (`watersources: 0`) require permitted export/manual CSV import.
2. WB PHED laboratory summary directory lacks GPS coordinates, street addresses, certificate numbers, and testing scope.
3. `412` rows from `west_bengal_gwq_2024.csv` failed West Bengal coordinate validation and were excluded.
