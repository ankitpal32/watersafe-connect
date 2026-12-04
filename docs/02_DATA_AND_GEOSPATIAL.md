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
| **Water-Testing Laboratories** | `laboratories` | **`374`** (**`22`** NABL-accredited, **`352`** government-recognized; `83` reconciled with JJM WQMIS + `158` new JJM labs) | **Connected (No GPS)** |
| **Public Drinking-Water Sources** | `watersources` | **`943`** (WB PHED WQMIS `source-list.php` across Nadia & Uttar Dinajpur blocks) | **Connected (No GPS)** |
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
  - `https://maps.wbphed.gov.in/wqmis/source-list.php` (`200 OK`): Publicly accessible per-district and per-block source listing (`district=336` Nadia: `18` blocks; `district=330` Uttar Dinajpur: `9` blocks) with genuine `Source ID`, `District`, `Block`, `Panchayat`, `Village`, `Habitation`, `Nearest Location`, `Source Site`, `Scheme`, `Working Status`, and `Source Category`.
  - `https://maps.wbphed.gov.in/wqmis/water_quality_result.php`: Redirects to **"Water Quality Login"** (individual source lab test results require PHED staff authentication; not bypassed).
  - `https://maps.wbphed.gov.in/web_gis/`: `internal/get_labpoints.php` and `internal/get_arsenic_points.php` return `null` / empty.
  - `https://wqdash.wbphed.gov.in/routine/graphical`: Timed out (`AbortError`).
- **Imported (`importPhedSources.js`):** **`943`** unique `WaterSource` records (`recordOrigin: 'phed_wqmis'`, `identityVerificationStatus: 'verified'`, `0` rejected, `943` missing GPS coordinates because `source-list.php` omits lat/lng, `0` with testing history).
- **Admin Import Workflow:** Implemented `POST /api/v1/admin/import/sources`, `POST /api/v1/admin/import/laboratories`, and `POST /api/v1/admin/import/tests` plus separate CSV/JSON import workflows in `AdminDashboardPage.jsx` with row preview, duplicate detection, coordinate validation, and rejected-row CSV download.

---

## 4. WB PHED & NABL & JJM WQMIS Laboratory Directory

- **Official Sources Connected:**
  - **WB PHED NABL/Recognition Directory:** `https://maps.wbphed.gov.in/house_hold-2020/nabl-laboratory-list` (`216` labs: `22` `nabl_accredited`, `194` `government_recognition`).
  - **JJM WQMIS (`https://ejalshakti.gov.in/WQMIS/Main/location_lab` & `/WQMIS/Main/labpara_sample_list`):** Discovered **`241`** West Bengal laboratories with full addresses, PIN codes, management types (`227` `GOVT`, `12` `WTP`, `2` other), decrypted JJM `jjmLabId` & `jjmDistrictId`, and tested parameter lists (`37` parameter lists fetched within timeout).
- **PHED Laboratory Map Investigation (`https://maps.wbphed.gov.in/laboratory/`):** Backend endpoints (`internal/get_labpoints.php`) return `"Server not connect"`.
- **Reconciled (`reconcileJjmLabs.js`):** Reused **`83`** existing WB PHED records, imported **`158`** new JJM WQMIS laboratories (`0` duplicates), preserving all `22` NABL-accredited statuses (`374` total laboratories; all `374` marked `LOCATION_UNVERIFIED` because neither directory publishes numeric coordinates).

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
