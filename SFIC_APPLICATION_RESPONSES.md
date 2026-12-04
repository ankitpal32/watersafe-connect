# SFIC 2026 Eastern Region — Copy-Ready Application Responses

**Portal:** `https://sficeast.wb.gov.in/en` | **Category:** Junior (Undergraduate) | **Theme:** Environment & Sustainability

---

### 1. Problem and Location
Across West Bengal (with a proposed controlled pilot focus in Nadia district), documented groundwater and drinking-water quality records are scattered across technical CSV files, GIS datasets, and English-only laboratory reports. In the official Central Ground Water Board (CGWB) dataset for West Bengal (`7,570` observations across `1,507` stations from `2000–2021`, including `90` stations in Nadia), `354` observations report Arsenic and `2,676` report Iron, yet ordinary residents cannot easily find source-level testing history, interpret `mg/L` or `BDL` values against BIS IS 10500:2012 limits in Bengali, or tell regional aquifer monitoring apart from household drinking-water certification.

### 2. Proposed Solution
WaterSafe Connect (WaterSafe Bengal) is a bilingual (English & Bengali) public-information and source-traceability Progressive Web App. It displays regional CGWB monitoring data separately from verified public drinking-water sources, translates laboratory results against BIS IS 10500:2012 (Amendment 1) in plain language, provides QR-code pages (`/s/:publicCode`) for verified public sources, and guides residents to official JJM WQMIS and NABL testing pathways. It complements—and does not replace—PHED, CGWB, or JJM.

### 3. Technology or Method
- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Leaflet + OpenStreetMap, `@fontsource/noto-sans-bengali`, and `vite-plugin-pwa` (Workbox offline reference caching with `NetworkOnly` exclusions on auth/admin/submissions).
- **Backend & Database:** Node.js, Express 5 REST API, MongoDB + Mongoose 8 (separate `GroundwaterStation` and `WaterSource` collections), Argon2id + session + CSRF + RBAC, Zod validation, `qrcode` SVG/PNG generation.
- **Data Validation:** Python scripts verifying SHA-256 checksums and reprojecting `EPSG:7755` -> `EPSG:4326` district polygons.

### 4. Implementation Route
The software prototype, CGWB/NWIC data pipeline, and automated tests (`19/19` backend, `2/2` frontend) are complete. Next steps are: (1) obtain local institutional permission and verified PHED source records in Nadia, (2) deploy over HTTPS and affix weatherproof QR labels to verified public sources, (3) run a supervised adult-only usability pilot (`n = 12`), and (4) refine Bengali clarity based on observed metrics.

### 5. Cost and Funding
Actual software development cost is `₹0` (open-source stack and public datasets). A lean 3-month controlled pilot in Nadia is estimated at **`₹7,800 – ₹13,200`** (cloud hosting & MongoDB `₹3,000–5,000`, domain `₹800–1,200`, QR label printing `₹1,000–2,000`, printed consent/task sheets & local travel `₹2,000–4,000`, contingency `₹1,000`), excluding any future physical laboratory testing fees. No grants or funding commitments are claimed.

### 6. Beneficiaries
Potential beneficiaries include rural households, public tube-well users, schools and community organisations, NABL/PHED water-testing laboratories (structured submission/verification queues), and local public-information managers. *(No field interviews have been conducted yet.)*

### 7. Timeline
- **Completed:** Architecture, bilingual React PWA, Express/MongoDB backend, `7,570`-row CGWB import, QR/lab/community/pilot modules, and Step 11 QA.
- **Weeks 1–3:** Institutional coordination & PHED source onboarding in Nadia.
- **Weeks 4–5:** HTTPS staging deployment & QR label placement.
- **Weeks 6–10:** Supervised adult-only usability pilot (`n = 12`) & UX refinement.
- **Weeks 11–12:** Publication of actual observed pilot report.

### 8. Expected Impact
Expected impact is bounded strictly to information accessibility and comprehension: faster discovery of documented records, clearer visibility of sample dates and verification status, plain-language Bengali understanding of BIS IS 10500:2012 limits, and transparent routing to JJM WQMIS. WaterSafe Connect does not claim to detect arsenic, test water physically, or reduce disease.

### 9. Scalability
MongoDB collections are indexed across all `23` West Bengal districts, Python ingestion scripts can repeatably import new CSV/GeoJSON drops, role-based access control supports onboarding accredited laboratories, and the `208`-key JSON translation architecture can add additional regional languages.

### 10. Prototype or Pilot Details
A working full-stack prototype is built and verified (`19/19` backend tests, `2/2` frontend tests, clean Vite PWA build, `1,507` real CGWB stations and `7,570` observations loaded). The `/admin/pilot` evaluation dashboard is verified with isolated test fixtures. **No real-world pilot participants or sessions (`0`) have been conducted yet**; a controlled `n = 12` adult-only pilot in Nadia is proposed pending institutional permission and verified PHED source records.
