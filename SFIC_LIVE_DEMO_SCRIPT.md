# WaterSafe Bengal — Live Website Demonstration Script (5–7 Minutes)

**Servers Required:** Backend (`http://127.0.0.1:5000`) + Frontend (`http://localhost:5173`) + MongoDB (`127.0.0.1:27017`).

| Step | Time | What to Click / Open | What to Show & Expected Screen | What to Say | Backup if Live Fails |
|---|---|---|---|---|---|
| **1. Problem** | 0:00–0:30 | Slide 02 of Pitch Deck PDF | CGWB WB data & accessibility gap | "Drinking-water data in WB exists in technical CSVs that residents cannot easily read or act on." | Stay on PDF Slide 02 |
| **2. Homepage** | 0:30–1:10 | Open `http://localhost:5173/` | Hero, Search form, Non-certification Disclaimer | "WaterSafe Connect is a bilingual public-information platform—not a water sensor or certifier." | Show `HomePage.jsx` / offline cached `/` |
| **3. Source Explorer** | 1:10–1:50 | Click **Sources** (`/sources`) | Search filters + `0` verified public sources notice | "Public drinking-water sources (`WaterSource`) are strictly separated from CGWB wells; currently 0 PHED sources are imported." | Show `DATA_EVIDENCE_REGISTER.md` |
| **4. Interactive Map** | 1:50–2:45 | Click **Map** (`/map`) | `1,507` CGWB stations, `23` WB districts, filter **Nadia** (`90` stations) | "Here are 1,507 real CGWB monitoring stations (90 in Nadia, 2000–2021) clearly labeled as regional groundwater monitoring." | Use `CGWB_DATA_VALIDATION_REPORT.md` |
| **5. Documented Station** | 2:45–3:20 | Click any Nadia CGWB marker | Popup + InfoPanel showing historical observation timeline | "Each station preserves original sample dates, units, and NWDP source attribution." | Show sample output in `cgwb-data-validation-report.md` |
| **6. Testing & BIS Limits** | 3:20–3:55 | Click **Learn** (`/learn`) | BIS IS 10500:2012 (Amd 1) guide (Arsenic `0.01 mg/L` No relaxation) | "We translate mg/L, BDL/ND, and BIS limits into plain language without altering scientific meaning." | Open `WATER_QUALITY_STANDARDS.md` |
| **7. Verification Status** | 3:55–4:20 | Open `/login` -> **Auto-Fill & Sign In (Demo Admin)** -> `/admin` | Admin Overview & Verification Queue | "Only moderated, authorised lab reports receive verified status; unverified records are clearly labeled." | Explain RBAC in `AUTHENTICATION_AND_PERMISSIONS.md` |
| **8. QR Access** | 4:20–4:55 | Open `/admin/qr-codes` | QR generation, printable label, revoke/replace lifecycle | "Verified public sources get 128-bit QR labels linking residents to permanent `/s/:publicCode` pages." | Show `QR_CODE_ARCHITECTURE.md` |
| **9. Bengali Switch** | 4:55–5:25 | Click **বাংলা** in Header | Instant UI switch using bundled `Noto Sans Bengali` | "Residents can switch between English and Bengali across navigation, map, and disclaimers." | Show `translations.js` (`208/208` keys) |
| **10. Community & Testing** | 5:25–5:55 | Open `/report-issue` & `/request-testing` | Observation form + `CR-...` tracking + JJM WQMIS links | "Residents track observations with hashed `CR-...` tokens and reach official JJM WQMIS / NABL labs." | Show `COMMUNITY_REPORTING.md` |
| **11. Pilot Dashboard** | 5:55–6:25 | Open `/admin/pilot` | Study metrics showing `0` real pilot sessions | "Our adult-only (`>=18`) pilot dashboard is built and tested; 0 real sessions have run yet." | Show `PILOT_RESULTS.md` |
| **12. Limitations** | 6:25–6:50 | Summarize honestly | `0` PHED sources, `0` Fluoride/Nitrate in WB CSV, `0` real pilot sessions | "We do not fabricate data or partnerships; field validation in Nadia awaits PHED records and permission." | Reference `SFIC_FINAL_READINESS_REPORT.md` |
