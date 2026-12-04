# 04 — Testing, Repairs and Pilot Readiness

**Last Updated:** 2026-12-04  
**Related Reports:** [01_PROJECT_AUDIT.md](./01_PROJECT_AUDIT.md) | [02_DATA_AND_GEOSPATIAL.md](./02_DATA_AND_GEOSPATIAL.md) | [03_BACKEND_SECURITY_AND_FEATURES.md](./03_BACKEND_SECURITY_AND_FEATURES.md)

## Table of Contents
1. [Bengali Accessibility, Responsive Design & PWA](#1-bengali-accessibility-responsive-design--pwa)
2. [Automated, Lint, Build & Live API Test Results](#2-automated-lint-build--live-api-test-results)
3. [Repairs Completed](#3-repairs-completed)
4. [Outstanding Defects, Advisories & Deployment Limitations](#4-outstanding-defects-advisories--deployment-limitations)
5. [Controlled Pilot Readiness & Prioritized Next Steps](#5-controlled-pilot-readiness--prioritized-next-steps)

---

## 1. Bengali Accessibility, Responsive Design & PWA

- **Bengali Localization (`translations.js`):** **`208 / 208`** EN/BN translation keys (`0` missing, `0` `\uFFFD` broken Unicode), `@fontsource/noto-sans-bengali` (`5.3.0`) bundled locally (`woff`/`woff2`), and technical units (`mg/L`, `μS/cm`) preserved.
- **Design System & WCAG 2.2 AA Contrast:** `#FFFFFF`, `#D95A00`, `#F5A000`, `#702900`, `#F7E5D2` (`#702900` on `#FFFFFF` = `10.47:1`, `#702900` on `#F7E5D2` = `8.52:1`, `#702900` on `#F5A000` = `4.94:1`, bold `#FFFFFF` on `#D95A00` = `3.88:1`).
- **Smooth Motion & Responsive Controls:** `scroll-behavior: smooth`, `scroll-padding-top: 84px`, `IntersectionObserver` `.ws-reveal`, `ScrollProgressBar`, `BackToTopButton`, mobile drawer body scroll lock, `prefers-reduced-motion: reduce`, `overflow-x: clip`, `overflow-x: auto` tables, and `44px` button touch targets.
- **PWA & Offline (`vite-plugin-pwa`):** `dist/sw.js` generated with **`51` precached entries** (`765.32 KiB`); `NetworkOnly` enforced on `/api/v1/auth`, `/api/v1/admin`, `/api/v1/reports`, `/api/v1/public/community-reports`, and `/api/v1/public/testing-requests`.

---

## 2. Automated, Lint, Build & Live API Test Results

| Check | Result |
|---|---|
| **Backend Tests (`cd backend; npm test`)** | **`19 / 19` passed** (`0` failed, `0` skipped) |
| **Frontend Tests (`cd frontend; node --test tests/frontend.test.js`)** | **`2 / 2` passed** |
| **Frontend Lint (`cd frontend; npm run lint`)** | **`0` errors**, **`13` existing warnings** (`react(set-state-in-effect)`) |
| **Production Build (`cd frontend; npm run build`)** | **Successful** (`0` errors, `1.02s`, `51` PWA precached entries) |
| **Live API Checks (`WaterSafe_Connect`)** | `/api/v1/health/ready`, `/sources`, `/groundwater/stations`, `/laboratories`, `/standards`, `/public/official-resources`, `/auth/login`, `/admin/overview` returned `200 OK` |
| **Live Headless Chrome (`320px–1440px` & Lighthouse)** | **Not tested** on this host (`DevToolsActivePort` not enabled) |

---

## 3. Repairs Completed

1. **P0 — Fixed `DB_NAME` Crash & `502 Bad Gateway`:** Changed `DB_NAME=WaterSafe Connect` -> `DB_NAME=WaterSafe_Connect` in `backend/.env` (resolved `InvalidNamespace` on `.sessions`).
2. **P0 — Fixed Browser Login `403` Cookie/CSRF Mismatch:** Added Vite `/api` proxy (`vite.config.js`) and `VITE_API_BASE_URL=/api/v1` for same-origin `localhost` & Wi-Fi LAN (`192.168.1.34:5173`) access.
3. **P0 — Production Hygiene:** Created root `.gitignore` and gated `SHOW_DEMO_LOGIN` in `LoginPage.jsx`.
4. **P1 — Fixed `demoUsers.js` Seed Target:** Updated `backend/src/seeds/demoUsers.js` to use `validateEnvironment()` + `connectDatabase()` so `demo-admin@watersafe.local` (`users: 1`) seeds into `WaterSafe_Connect`.
5. **P1 — Connected Real Datasets, Preview Import & Dashboard Counts:** Imported `3,745` CGWB/NWIC stations (`11,462` observations) and `216` WB PHED labs (`22` NABL, `194` Recognized; `locationStatus: LOCATION_UNVERIFIED` since `maps.wbphed.gov.in/laboratory/internal/get_labpoints.php` returned `"Server not connect"`); added `sourceStatusSummary` (NABL/PHED/testing-history/verification counts), file-upload + row-preview manual CSV/JSON import (`POST /api/v1/admin/import/sources`), and `LaboratoryMarker` status badges.

---

## 4. Outstanding Defects, Advisories & Deployment Limitations

1. **PHED Public Water Sources Unconnected (`watersources: 0`):** `analytics.wbphed.gov.in` (self-signed SSL) and `wqdash.wbphed.gov.in` (timeout) lack open public APIs.
2. **Live Responsive Browser & Lighthouse Audits Outstanding:** Execute on a host with Chrome debugging enabled.
3. **Dependency Advisories (`npm audit`):** `1` high in `backend/` (`zod`); `3` in `frontend/` (`@rollup/plugin-terser` moderate, `workbox-build` moderate, `serialize-javascript` high).

---

## 5. Deployment Checklist, Pilot Readiness & Prioritized Next Steps

- **Pre-Deployment Gates (No automatic deployment performed):**
  1. Resolve `npm audit` advisories (`zod` in `backend/`, `workbox-build` / `serialize-javascript` in `frontend/`).
  2. Set `NODE_ENV=production`, `DB_NAME=WaterSafe_Connect`, strong `SESSION_SECRET`, `FRONTEND_URL`, `PUBLIC_APP_URL` (HTTPS), `VITE_API_BASE_URL=/api/v1`, and keep `VITE_ENABLE_DEMO_LOGIN` unset (`false`).
  3. Serve `frontend/dist/` behind an HTTPS reverse proxy forwarding `/api/*` same-origin to `backend/`, create real staff accounts (`npm run admin:create`), and verify `/api/v1/health/ready` and `/s/:publicCode`.
- **Pilot Readiness:** **Ready for demonstration and controlled pilot preparation** (`PILOT_PROTOCOL.md` logic in `/admin/pilot` verified; `0` real pilot sessions conducted yet). **Not ready for unsupervised public production deployment** until:
  1. **P0:** Upgrade `zod` and `workbox-build`/`serialize-javascript`; configure production HTTPS & secrets.
  2. **P1:** Obtain local institutional permission in Nadia and import verified PHED `WaterSource` records via `/admin` (`POST /api/v1/admin/import/sources`).
  3. **P2:** Run live Chrome DevTools (`320px–1440px`) and Lighthouse audits on a configured host.
