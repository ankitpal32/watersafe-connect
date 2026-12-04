# WaterSafe Connect (WaterSafe Bengal)

Bilingual (English and Bengali) public-information and source-traceability platform for drinking-water quality information, BIS IS 10500:2012 (Amendment 1) reference guidance, CGWB groundwater monitoring transparency, and WB PHED laboratory records in West Bengal, India.

> WaterSafe Connect is an informational platform only. It does **not** test water physically, detect contamination, or certify drinking-water safety without verified laboratory evidence.

## Architecture
- **Frontend (`frontend/`):** React 19, Vite 8, Tailwind CSS v4 (`#FFFFFF`, `#D95A00`, `#F5A000`, `#702900`, `#F7E5D2`), React Router v8, Lucide React, React Leaflet + OpenStreetMap, `@fontsource/noto-sans-bengali`, `vite-plugin-pwa`.
- **Backend (`backend/`):** Node.js, Express 5, MongoDB + Mongoose 8, Argon2id, `express-session` (`connect-mongo`), `X-CSRF-Token`, RBAC, Zod, Helmet, Multer 2.x, `qrcode`.
- **Data Pipeline (`scripts/`, `backend/scripts/`):** Python 3 & Node.js validation/import for NWDP CGWB (2000–2021 & 2024), NWIC district boundaries, and WB PHED NABL/Recognized laboratories.

## Local Setup Instructions

### 1. MongoDB & Environment
- Ensure MongoDB is running locally (`127.0.0.1:27017`) or configure MongoDB Atlas in `backend/.env` (`MONGODB_URI`, `DB_NAME=WaterSafe_Connect`, `SESSION_SECRET`).
- Note: MongoDB database names cannot contain spaces (use `WaterSafe_Connect`, not `WaterSafe Connect`).

### 2. Backend Startup & Data Seeding
```powershell
cd backend
npm install
npm run data:import-cgwb       # 1,507 stations, 7,570 obs (2000-2021)
node scripts/importCgwb2024.js # 2,238 stations, 3,892 obs (2024)
node scripts/importPhedLabs.js # 216 official WB PHED labs
npm run data:seed-standards    # 11 BIS/WHO standards
npm run data:seed-resources    # 4 official resource links
node src/seeds/demoUsers.js    # Seeds demo-admin@watersafe.local
npm start                      # Listens on http://127.0.0.1:5000
```

### 3. Frontend Startup (Localhost & Wi-Fi LAN)
```powershell
cd frontend
npm install
npm run dev -- --host --port 5173
```
- Configure `frontend/.env` with `VITE_API_BASE_URL=/api/v1` so `/api/v1/*` requests proxy same-origin through Vite to `http://127.0.0.1:5000` (required for `SameSite=Lax` session cookies on `localhost` and Wi-Fi LAN devices).

### 4. Testing & Builds
- Backend tests: `cd backend && npm test`
- Frontend lint, unit tests & production build: `cd frontend && npm run lint && node --test tests/frontend.test.js && npm run build`

## Consolidated Audit & Technical Documentation (`docs/`)
- [01_PROJECT_AUDIT.md](./docs/01_PROJECT_AUDIT.md) — Project overview, architecture, feature matrix, and missing integrations.
- [02_DATA_AND_GEOSPATIAL.md](./docs/02_DATA_AND_GEOSPATIAL.md) — CGWB/NWIC datasets, PHED portals, laboratory directory, and map layers.
- [03_BACKEND_SECURITY_AND_FEATURES.md](./docs/03_BACKEND_SECURITY_AND_FEATURES.md) — Express 5 APIs, MongoDB collections, auth/CSRF/RBAC, security, QR, lab, and community workflows.
- [04_TESTING_REPAIRS_AND_PILOT_READINESS.md](./docs/04_TESTING_REPAIRS_AND_PILOT_READINESS.md) — Accessibility, PWA, test/build results, repairs, deployment checklist, and pilot readiness.
