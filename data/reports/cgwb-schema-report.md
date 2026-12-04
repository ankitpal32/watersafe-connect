# CGWB West Bengal Chemical Dataset – Schema & Inspection Report

- **Source File:** `data\raw\cgwb\cgwb_west_bengal_chemical_1961_2025.csv`
- **Encoding Verified:** `UTF-8` (`utf-8-sig`)
- **Total Columns:** 46
- **Total Rows:** 7570
- **Observation Date Range:** 2000-05-25 to 2021-05-30
- **Unique Station Names:** 1507
- **Distinct Districts:** 25
- **Distinct Blocks:** 306
- **Distinct Villages:** 1178
- **Coordinates:** Valid = 7570, Missing = 0, Invalid/Out-of-bounds = 0
- **Exact Duplicate Rows:** 0
- **Station+Date Pairs Appearing >1 Time:** 56

## Column List & Missing Frequency

| # | Column Name | Missing Count | Missing % |
| ---: | :--- | ---: | ---: |
| 1 | `SlNo` | 0 | 0.0% |
| 2 | `Station` | 0 | 0.0% |
| 3 | `Agency` | 0 | 0.0% |
| 4 | `State LGD Code` | 0 | 0.0% |
| 5 | `State` | 0 | 0.0% |
| 6 | `District LGD Code` | 0 | 0.0% |
| 7 | `District` | 0 | 0.0% |
| 8 | `Tehsil` | 219 | 2.9% |
| 9 | `Block` | 258 | 3.4% |
| 10 | `Village` | 258 | 3.4% |
| 11 | `River` | 7570 | 100.0% |
| 12 | `Basin` | 7570 | 100.0% |
| 13 | `Tributary` | 7570 | 100.0% |
| 14 | `Subtributary` | 7570 | 100.0% |
| 15 | `SubSubtributary` | 7570 | 100.0% |
| 16 | `Local River` | 7570 | 100.0% |
| 17 | `Latitude` | 0 | 0.0% |
| 18 | `Longitude` | 0 | 0.0% |
| 19 | `Data Acquisition Time` | 0 | 0.0% |
| 20 | `Potential of Hydrogen (pH)` | 426 | 5.6% |
| 21 | `Electric Conductivity (μS/cm)` | 2 | 0.0% |
| 22 | `Total Dissolved Solids (mg/L)` | 6665 | 88.0% |
| 23 | `Carbonate (mg/L)` | 5534 | 73.1% |
| 24 | `Bicarbonate (mg/L)` | 424 | 5.6% |
| 25 | `Total Alkalinity (mg/L as CaCO3)` | 6581 | 86.9% |
| 26 | `Chloride (mg/L)` | 447 | 5.9% |
| 27 | `Nitrate N (mgN/L)` | 7570 | 100.0% |
| 28 | `Sulphate (mg/L)` | 2155 | 28.5% |
| 29 | `Phosphate(mg/L)` | 7420 | 98.0% |
| 30 | `Silica(mg/L)` | 5916 | 78.2% |
| 31 | `Fluoride (mg/L)` | 7570 | 100.0% |
| 32 | `Total Hardness (mgCaCO3/L)` | 784 | 10.4% |
| 33 | `Calcium (mg/L)` | 413 | 5.5% |
| 34 | `Magnesium (mg/L)` | 415 | 5.5% |
| 35 | `Sodium (mg/L)` | 533 | 7.0% |
| 36 | `Potassium (mg/L)` | 7570 | 100.0% |
| 37 | `Iron(mg/L)` | 4894 | 64.6% |
| 38 | `Arsenic (mg/L)` | 7216 | 95.3% |
| 39 | `Uranium(mg/L)` | 7570 | 100.0% |
| 40 | `Manganese (mg/L)` | 7570 | 100.0% |
| 41 | `Copper (mg/L)` | 7570 | 100.0% |
| 42 | `Lead (mg/L)` | 7570 | 100.0% |
| 43 | `Zinc (mg/L)` | 7570 | 100.0% |
| 44 | `Nickel (mg/L)` | 7570 | 100.0% |
| 45 | `Cadmium (mg/L)` | 7570 | 100.0% |
| 46 | `Chromium (mg/L)` | 7570 | 100.0% |

## Water-Quality Parameters & Units

| Parameter Column | Unit | Valid Numeric | Qualifier Only | Missing | Invalid |
| :--- | :--- | ---: | ---: | ---: | ---: |
| `Potential of Hydrogen (pH)` | `pH` | 7144 | 0 | 426 | 0 |
| `Electric Conductivity (μS/cm)` | `μS/cm` | 7568 | 0 | 2 | 0 |
| `Total Dissolved Solids (mg/L)` | `mg/L` | 905 | 0 | 6665 | 0 |
| `Carbonate (mg/L)` | `mg/L` | 2036 | 0 | 5534 | 0 |
| `Bicarbonate (mg/L)` | `mg/L` | 7146 | 0 | 424 | 0 |
| `Total Alkalinity (mg/L as CaCO3)` | `mg/L as CaCO3` | 989 | 0 | 6581 | 0 |
| `Chloride (mg/L)` | `mg/L` | 7123 | 0 | 447 | 0 |
| `Nitrate N (mgN/L)` | `mgN/L` | 0 | 0 | 7570 | 0 |
| `Sulphate (mg/L)` | `mg/L` | 5415 | 0 | 2155 | 0 |
| `Phosphate(mg/L)` | `mg/L` | 150 | 0 | 7420 | 0 |
| `Silica(mg/L)` | `mg/L` | 1654 | 0 | 5916 | 0 |
| `Fluoride (mg/L)` | `mg/L` | 0 | 0 | 7570 | 0 |
| `Total Hardness (mgCaCO3/L)` | `mgCaCO3/L` | 6786 | 0 | 784 | 0 |
| `Calcium (mg/L)` | `mg/L` | 7157 | 0 | 413 | 0 |
| `Magnesium (mg/L)` | `mg/L` | 7155 | 0 | 415 | 0 |
| `Sodium (mg/L)` | `mg/L` | 7037 | 0 | 533 | 0 |
| `Potassium (mg/L)` | `mg/L` | 0 | 0 | 7570 | 0 |
| `Iron(mg/L)` | `mg/L` | 2676 | 0 | 4894 | 0 |
| `Arsenic (mg/L)` | `mg/L` | 354 | 0 | 7216 | 0 |
| `Uranium(mg/L)` | `mg/L` | 0 | 0 | 7570 | 0 |
| `Manganese (mg/L)` | `mg/L` | 0 | 0 | 7570 | 0 |
| `Copper (mg/L)` | `mg/L` | 0 | 0 | 7570 | 0 |
| `Lead (mg/L)` | `mg/L` | 0 | 0 | 7570 | 0 |
| `Zinc (mg/L)` | `mg/L` | 0 | 0 | 7570 | 0 |
| `Nickel (mg/L)` | `mg/L` | 0 | 0 | 7570 | 0 |
| `Cadmium (mg/L)` | `mg/L` | 0 | 0 | 7570 | 0 |
| `Chromium (mg/L)` | `mg/L` | 0 | 0 | 7570 | 0 |

## District Record Distribution

| District (Raw CSV) | Observation Rows |
| :--- | ---: |
| BANKURA | 728 |
| BARDDHAMAN | 51 |
| BIRBHUM | 809 |
| COOCH BEHAR | 266 |
| Calcutta | 44 |
| DAKSHIN DINAJPUR | 2 |
| DARJILING | 205 |
| East Medinipur | 146 |
| HOWRAH | 237 |
| HUGLI | 284 |
| JALPAIGURI | 416 |
| JHARGRAM | 76 |
| KOLKATA | 15 |
| MALDAH | 359 |
| MURSHIDABAD | 505 |
| NADIA | 458 |
| NORTH 24 PARGANAS | 328 |
| NORTH DINAJPUR | 183 |
| PASCHIM BARDHAMAN | 301 |
| PURBA BARDHAMAN | 451 |
| PURULIYA | 555 |
| SOUTH 24 PARGANAS | 642 |
| South Dinajpur | 132 |
| UTTAR DINAJPUR | 17 |
| West Medinipur | 360 |
