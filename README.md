# WaterSafe Connect (WaterSafe Bengal)

**WaterSafe Connect** is a bilingual (**English & Bengali**) public-information, water-quality transparency, and source-traceability platform for West Bengal, India. It unifies **BIS IS 10500:2012 (Amendment 1)** drinking-water standards, **Central Ground Water Board (CGWB / NWIC)** aquifer monitoring datasets, **WB PHED & JJM WQMIS** water-testing laboratory directories, and **WB PHED WQMIS** public drinking-water source records into an accessible, mobile-first web application.

> **Important Disclaimer:** WaterSafe Connect is an informational and record-traceability platform only. It does **not** physically test water, detect contamination in real time, or certify any source as safe without verified laboratory evidence.

---

## Key Capabilities

- **Bilingual Public Portal (EN / বাংলা):** Full English and Bengali localization (`@fontsource/noto-sans-bengali`), WCAG 2.2 AA high-contrast palette (`#FFFFFF`, `#D95A00`, `#F5A000`, `#702900`, `#F7E5D2`), and offline-ready PWA (`vite-plugin-pwa`).
- **Interactive 3-Layer Geospatial Map (`Leaflet` + `OpenStreetMap`):**
  1. **Public Drinking-Water Sources** — Strictly separated from aquifer monitoring wells; unverified coordinates are never plotted as map pins.
  2. **CGWB / NWIC Groundwater Monitoring Stations** — `3,745` stations and `11,462` observations (`2000–2021` & `2024`), with district/block/parameter/year filtering and mobile-safe marker capping.
  3. **Water-Testing Laboratories** — `374` official laboratories (`22` NABL-accredited, `352` government-recognized) reconciled between WB PHED and JJM WQMIS, with management (`PHED / Govt` vs `NGO`) and accreditation filters.
- **QR Source Traceability & Laboratory Verification:** Permanent QR codes (`/s/:publicCode`), sample chain-of-custody events, versioned PDF laboratory reports, and automated BIS IS 10500:2012 / WHO parameter evaluation.
- **Community Reporting & Testing Requests:** Public issue reporting with tracking tokens (`CR-*` / `TR-*`), moderation workflows, and external referral tracking.
- **Admin & Verifier Console (`/admin`):** Real-time MongoDB KPIs, analytics charts, verification queue, QR lifecycle management, pilot evaluation tools, audit logs, and admin-controlled CSV/JSON import workflows (with row preview, coordinate validation, duplicate detection, and rejected-row CSV export) for sources, laboratories, and test observations.

---

## Verified Dataset Inventory (`watersafe_connect`)

| Dataset / Module | Source Authority | Live Records | Notes |
|---|---|---|---|
| **CGWB Groundwater Stations & Observations** | CGWB / NWIC (`nwdp.nwic.gov.in`) | `3,745` stations / `11,462` observations | `2000–2021` & `2024` datasets; `EPSG:4326` validated |
| **Water-Testing Laboratories** | WB PHED & JJM WQMIS (`ejalshakti.gov.in`) | `374` (`22` NABL, `352` Govt-recognized) | `83` reconciled, `158` newly imported; `LOCATION_UNVERIFIED` where portals omit GPS |
| **Public Drinking-Water Sources** | WB PHED WQMIS (`maps.wbphed.gov.in/wqmis/`) | `943` (Nadia & Uttar Dinajpur blocks) | Official source IDs & operational status; `LOCATION_UNVERIFIED` where portal omits GPS |
| **Water-Quality Standards** | BIS IS 10500:2012 (Amd 1) & WHO | `11` | Parameter limits & unit normalization |
| **Official Resources** | DDWS / JJM / BIS / NABL | `4` | Authoritative reference links |

---

## Technology Stack

- **Frontend (`frontend/`):** React `19.3`, Vite `8.4`, Tailwind CSS `4.3`, React Router `8.5`, React Leaflet `5.0` (`leaflet 1.9`), Lucide React, `@fontsource/noto-sans-bengali`, `vite-plugin-pwa`, `oxlint`.
- **Backend (`backend/`):** Node.js (ESM), Express `5.1`, MongoDB + Mongoose `8.13`, `argon2` (`Argon2id`), `express-session` + `connect-mongo`, CSRF protection (`X-CSRF-Token`), RBAC (`ADMIN`, `VERIFIER`, `LAB_OPERATOR`, `CONTRIBUTOR`), `zod`, `helmet`, `multer`, `qrcode`.

---

## Project Structure

```text
watersafe-connect/
├── backend/
│   ├── scripts/           # Idempotent CGWB, JJM, PHED import & seeding scripts
│   ├── src/
│   │   ├── config/        # Environment validation & MongoDB connection
│   │   ├── controllers/   # REST API handlers (public, auth, admin, QR, pilot)
│   │   ├── middleware/    # Auth, RBAC, CSRF, rate limiting, PDF upload
│   │   ├── models/        # Mongoose schemas (WaterSource, Laboratory, TestRecord, etc.)
│   │   ├── routes/        # /api/v1 router
│   │   ├── services/      # Audit logging, storage, BIS compliance engine
│   │   └── validators/    # Zod request schemas
│   └── tests/             # Unit & integration test suites (node:test + supertest)
├── frontend/
│   ├── public/data/       # District GeoJSON boundaries & summaries
│   ├── src/
│   │   ├── components/    # Map explorer, layout, admin charts, UI primitives
│   │   ├── pages/         # Public, source/lab detail, QR, and admin pages
│   │   ├── services/      # API client (waterSafeApi.js, mapDataService.js)
│   │   └── utils/         # Coordinate validation, offline store, formatting
│   └── tests/             # Frontend unit tests
├── data/                  # Raw & processed official datasets + pre-import backups
└── docs/                  # Consolidated technical & audit documentation (4 files)
```

---

## Local Development Setup

### Prerequisites
- **Node.js** `20+` (tested on Node `26.x`)
- **MongoDB** running locally on `127.0.0.1:27017` (or a configured MongoDB Atlas URI)

### 1. Configure Environment Variables

Create or verify `backend/.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=watersafe_connect
FRONTEND_URL=http://localhost:5173,http://192.168.1.34:5173
PUBLIC_APP_URL=http://localhost:5173
SESSION_SECRET=replace-with-a-strong-random-secret
MAX_UPLOAD_SIZE=5242880
REPORT_STORAGE_PATH=./storage/reports
```
> **Note:** MongoDB database names must not contain spaces (use `watersafe_connect` or `WaterSafe_Connect`).

Create or verify `frontend/.env`:
```env
VITE_API_BASE_URL=/api/v1
```
Using `/api/v1` routes API calls same-origin through Vite's dev proxy to `http://127.0.0.1:5000`, ensuring `SameSite=Lax` session cookies and CSRF headers work across both `localhost` and LAN IPs.

### 2. Install Dependencies, Seed Data & Start Backend

```powershell
cd backend
npm install

# Import official datasets (idempotent)
npm run data:import-cgwb
node scripts/importCgwb2024.js
node scripts/importPhedLabs.js
node scripts/reconcileJjmLabs.js
node scripts/importPhedSources.js

# Seed standards, official resources, and local admin user
npm run data:seed-standards
npm run data:seed-resources
node src/seeds/demoUsers.js

# Start API server (http://127.0.0.1:5000)
npm start
```

### 3. Start Frontend

```powershell
cd frontend
npm install
npm run dev -- --host --port 5173
```
Open `http://localhost:5173/` in your browser.

---

## Testing, Linting & Production Build

```powershell
# Backend unit & integration tests (19/19)
cd backend
npm test

# Frontend lint, unit tests (2/2), and production PWA build
cd frontend
npm run lint
node --test tests/frontend.test.js
npm run build
```

---

## Documentation (`docs/`)

All project audits, geospatial provenance, security details, and readiness checks are maintained in four consolidated documents:

- [01_PROJECT_AUDIT.md](./docs/01_PROJECT_AUDIT.md) — Project overview, architecture, feature inventory, and overall assessment.
- [02_DATA_AND_GEOSPATIAL.md](./docs/02_DATA_AND_GEOSPATIAL.md) — CGWB/NWIC, WB PHED, and JJM WQMIS datasets, provenance, and map layers.
- [03_BACKEND_SECURITY_AND_FEATURES.md](./docs/03_BACKEND_SECURITY_AND_FEATURES.md) — Express 5 APIs, MongoDB schemas, Argon2id, CSRF, RBAC, QR, and case workflows.
- [04_TESTING_REPAIRS_AND_PILOT_READINESS.md](./docs/04_TESTING_REPAIRS_AND_PILOT_READINESS.md) — Accessibility, PWA, test/build results, repairs, and pilot readiness.
