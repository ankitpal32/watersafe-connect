# WaterSafe Bengal — SFIC 2026 Eastern Region 12-Slide Pitch Deck (Source)

> **Rendered PDF:** [WaterSafe_Bengal_SFIC_2026_Pitch_Deck.pdf](file:///c:/Users/ankit/Desktop/watersafe-connect/WaterSafe_Bengal_SFIC_2026_Pitch_Deck.pdf) *(16:9 widescreen, 12 slides, generated via ReportLab).*  
> *Note: `.pptx` was not generated because `python-pptx` is not installed in this environment.*

---

## Slide 01 — Title
- **Title:** WaterSafe Bengal
- **Subtitle:** Making Documented Drinking-Water Quality Information Accessible
- **Competition:** Seva First Innovation Challenge (SFIC) 2026 – Eastern Region (`https://sficeast.wb.gov.in/en`)
- **Category & Theme:** Junior Category (Undergraduate) | Environment & Sustainability
- **Positioning:** Independent student innovation prototype. No government logo or endorsement implied.

## Slide 02 — The Real Problem
- **Documented Contamination & Variability:** In the official NWDP CGWB West Bengal dataset (`2000–2021`), `354` of `7,570` observations include valid Arsenic (`mg/L`) and `2,676` include Iron (`mg/L`). Groundwater quality varies across aquifers and wells.
- **Information Accessibility Gap:** Official CSV/GIS datasets use technical units (`mg/L`, `μS/cm`) and detection qualifiers (`BDL`, `ND`) without plain-language BIS IS 10500:2012 context or Bengali explanations.
- **Data Boundary:** `Fluoride = 0` and `Nitrate = 0` valid rows in this WB CSV; `78` stations have coordinate-conflict flags preserved transparently.

## Slide 03 — Who Is Affected?
- Potential beneficiaries: Rural residents, public tube-well users, schools & community organisations, local water-testing laboratories, and public information managers.
- *Honest Disclosure:* Derived from public-service workflow analysis; **0 real interviews conducted yet**.

## Slide 04 — Existing Government Infrastructure
- **Existing Systems:** CGWB (`https://cgwb.gov.in/en/ground-water-quality`), West Bengal PHED (`https://wbphed.gov.in`), JJM WQMIS (`https://ejalshakti.gov.in`), BIS IS 10500:2012, and NABL-accredited laboratories.
- **Complementary Role:** WaterSafe Connect translates documented records into Bengali/English, adds QR point-of-use traceability, and routes residents to official JJM WQMIS & NABL testing pathways — **never replacing** PHED, CGWB, or JJM.

## Slide 05 — The Information Accessibility Opportunity
- **Research Question:** *"Can residents more easily find and understand documented drinking-water testing information through a bilingual, source-oriented interface?"*
- **Six Pillars:** Source identification, testing history, laboratory report access, verification status, Bengali explanations, and QR public pages. *(Hypothesis pending field pilot.)*

## Slide 06 — The WaterSafe Solution
- **Implemented Modules:** Source Explorer (`/sources`), Interactive Map (`/map` with `1,507` CGWB stations & `23` WB districts), Source Detail & History (`/sources/:sourceId`), QR Public Page (`/s/:publicCode`), Bengali & Offline PWA (`/help`), and Community/Pilot Admin (`/admin/pilot`).
- *Note:* Capture live browser screenshots from `http://localhost:5173` before portal upload.

## Slide 07 — How the System Works
`Public datasets / permitted source records -> Data validation (SHA-256 & coords) -> Source identification (CGWB != Tap) -> Testing-record association -> Verification -> Public information page & QR -> Resident access (EN/BN/PWA) -> Community enquiry or JJM WQMIS follow-up`
- No AI contamination detection; authorised laboratory verification is required.

## Slide 08 — Technology & Implementation
- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router v8, Leaflet + React Leaflet + OpenStreetMap, `@fontsource/noto-sans-bengali`, `vite-plugin-pwa` (Workbox).
- **Backend & DB:** Node.js, Express 5, MongoDB + Mongoose 8, Argon2 + Session + CSRF, Zod, Helmet, Multer, `qrcode`.
- **Data Pipeline:** Python validation (`EPSG:7755` -> `EPSG:4326`, SHA-256).

## Slide 09 — Demonstration & Validation
- **COMPLETED:** Website, Map, CGWB Import (`1,507` stations / `7,570` rows), BIS Engine, QR & Lab APIs, EN/BN i18n (`208/208` keys), `19/19` Backend & `2/2` Frontend tests.
- **IMPLEMENTED BUT NOT FULLY TESTED:** PWA build (`dist/sw.js`, `51` precached entries) & responsive CSS (live Chrome DevTools viewport & Lighthouse pass pending on configured host).
- **BLOCKED BY EXTERNAL DEPENDENCY:** Public PHED drinking-water source records (`0` `WaterSource` imported).
- **PLANNED:** *"Controlled usability pilot proposed; field validation pending."* (`0` real sessions).

## Slide 10 — Implementation Plan & Budget (INR)
- **Actual Development Cost:** `₹0` (open-source stack + public datasets).
- **Estimated Pilot Budget:** Hosting & MongoDB (3 mo) `₹3,000–5,000`; Domain `₹800–1,200`; QR Labels `₹1,000–2,000`; Travel & Print `₹2,000–4,000`; Contingency `₹1,000` -> **Total `₹7,800–13,200`**.
- **Future Lab Testing:** Separate/TBD only if physical sampling is funded. No committed grants claimed.

## Slide 11 — Impact & Scalability
- **Immediate Outcome Targets:** Faster discovery (`>= 80%` task completion target), non-certification comprehension (`>= 85%` target), Bengali clarity (`>= 4.0/5` target), transparent provenance.
- **Scalability:** 23 WB districts, permitted PHED integration, NABL lab onboarding, additional languages. *(No disease-reduction or arsenic-detection claims.)*

## Slide 12 — Conclusion
- *"WaterSafe Bengal aims to make reliable drinking-water information easier to access, understand and act upon."*
- Ready for supervised SFIC 2026 demonstration; field validation and PHED source onboarding remain the next responsible steps.
