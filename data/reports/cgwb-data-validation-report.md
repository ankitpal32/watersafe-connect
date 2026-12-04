# CGWB West Bengal Data Validation Report

- **Processed At:** 2026-12-03T17:35:33.025248+00:00
- **Raw File:** `data\raw\cgwb\cgwb_west_bengal_chemical_1961_2025.csv` (1,685,713 bytes, SHA-256: `b9391d728463f9f05543f6177d2dcb65962e2d2b7899d2ace2e3998a117213ba`)
- **Total Records:** 7570
- **Distinct Monitoring Stations (`CGWB_GROUNDWATER_MONITORING_STATION`):** 1507
- **Actual Observation Date Range:** 2000-05-25 to 2021-05-30 (Catalogue label: 1961–2025)
- **Coordinates:** {'valid': 7570}
- **Date Parsing:** {'valid': 7570}
- **LGD District Code Matching:** {'exact_lgd_code_match': 7511, 'unmatched_lgd_code': 59}
- **Point-in-Polygon vs. Matched District Boundary:** {'inside_matched_district': 7239, 'outside_matched_district': 272, 'unmatched_district_boundary': 59}
- **Exact Duplicate Rows:** 0
- **Repeated Station+Date Pairs:** 36
- **Stations with Conflicting Coordinates Across Years:** 78

## Outputs Generated

- `data\processed\cgwb\west-bengal-chemical-records.json` (19,475,220 bytes)
- `data\processed\cgwb\west-bengal-monitoring-stations.geojson` (5,518,206 bytes)
- `data\processed\cgwb\west-bengal-district-summary.json` (36,785 bytes)
- `frontend\public\data\cgwb-monitoring-stations.geojson` (5,518,206 bytes)
- `frontend\public\data\cgwb-district-summary.json` (36,785 bytes)
