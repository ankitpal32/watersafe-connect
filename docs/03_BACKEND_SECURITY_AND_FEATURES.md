# 03 — Backend, Security and Core Features Audit

**Last Updated:** 2026-12-04  
**Related Reports:** [01_PROJECT_AUDIT.md](./01_PROJECT_AUDIT.md) | [02_DATA_AND_GEOSPATIAL.md](./02_DATA_AND_GEOSPATIAL.md) | [04_TESTING_REPAIRS_AND_PILOT_READINESS.md](./04_TESTING_REPAIRS_AND_PILOT_READINESS.md)

## Table of Contents
1. [Express 5 Backend & MongoDB Architecture](#1-express-5-backend--mongodb-architecture)
2. [API Endpoints & Validation](#2-api-endpoints--validation)
3. [Authentication, Argon2id, CSRF, RBAC & Security Findings](#3-authentication-argon2id-csrf-rbac--security-findings)
4. [Laboratory Reports & Verification Workflows](#4-laboratory-reports--verification-workflows)
5. [QR Source Identification](#5-qr-source-identification)
6. [Community Reporting, Testing Requests & Follow-Up](#6-community-reporting-testing-requests--follow-up)
7. [Bengali Language & PWA Functionality](#7-bengali-language--pwa-functionality)

---

## 1. Express 5 Backend & MongoDB Architecture

- **Runtime:** Express 5 (`backend/src/app.js`, `server.js`) connected to MongoDB Atlas database **`WaterSafe_Connect`** (`backend/.env`).
- **MongoDB Collections & Relationships:**
  - *Groundwater (Separate):* `groundwaterstations` (`3,745`), `groundwaterobservations` (`11,462`), `datasources` (`3`: `CGWB_WB_CHEMICAL_1961_2025`, `NWIC_WB_GWQ_2024`, `WBPHE_NABL_LAB_LIST_2026`).
  - *Drinking-Water & Lab:* `watersources` (`0`), `sourcerequests` (`0`), `laboratories` (`216`), `samples` (`0`), `sampletraceabilityevents` (`0`), `testrecords` (`0`), `reports` (`0`), `reportversions` (`0`), `verificationreviews` (`0`), `qrcoderecords` (`0`).
  - *Standards & Community:* `waterqualitystandards` (`11`), `officialresources` (`4`), `communityreports` (`0`), `testingrequests` (`0`), `externalreferrals` (`0`), `caseevents` (`0`), `followups` (`0`).
  - *Auth, Audit & Pilot:* `users` (`1`: `demo-admin@watersafe.local`), `sessions`, `auditlogs`, `pilotstudies`, `pilotparticipants`, `pilotsessions`, `pilottasks`, `pilotresponses`, `pilotfeedbacks`, `pilotevidences` (pilot collections `0` in Atlas).

---

## 2. API Endpoints & Validation

- **Public Endpoints (Live `200 OK` Verified):** `/api/v1/health/live`, `/api/v1/health/ready`, `/api/v1/sources`, `/api/v1/groundwater/stations`, `/api/v1/laboratories`, `/api/v1/standards`, `/api/v1/public/official-resources`, `/api/v1/public/sources/:publicCode`, `/api/v1/public/community-reports`, `/api/v1/public/testing-requests`, `/api/v1/auth/csrf`, `/api/v1/auth/me`.
- **Admin Endpoints (Live `200 OK` Verified):** `/api/v1/admin/overview` (returns real `sourceStatusSummary`), `/api/v1/admin/data-sources`, `/api/v1/admin/import/sources`, `/api/v1/admin/pilot/dashboard`, plus source/lab/sample/report/verification/QR/community routes.
- **Input Validation:** Zod schemas (`backend/src/validators/schemas.js`) reject field injection, invalid coordinates, and under-18 pilot participants.

---

## 3. Authentication, Argon2id, CSRF, RBAC & Security Findings

- **Auth & Passwords:** `argon2` password hashing (`User.js`), `express-session` (`connect-mongo`), session regeneration on login (`authController.js`), `httpOnly` + `sameSite: 'lax'` cookies.
- **CSRF & RBAC:** `X-CSRF-Token` checked via `crypto.timingSafeEqual` (`middleware/auth.js`); admin routes enforce `requireRoles('ADMIN', 'VERIFIER', 'LAB_OPERATOR')`.
- **File Security & Headers:** PDF uploads (`multer`) enforce `5MB` limit (`MAX_UPLOAD_SIZE`), PDF magic-byte validation (`assertValidPdfBuffer`), private disk staging (`backend/storage/reports`), `helmet`, `express-rate-limit`, and `Cache-Control: no-store` on `/auth`, `/admin`, `/reports`, `/public/community-reports`, `/public/testing-requests`.
- **Security Hardening Applied:** Added root `.gitignore` (excluding `.env`, `backend/.env`, `node_modules/`, `frontend/dist/`, `backend/storage/reports/`), gated `SHOW_DEMO_LOGIN` in `LoginPage.jsx`, and configured same-origin `/api` proxy in `frontend/vite.config.js`.
- **Dependency Advisories (`npm audit`):** `backend/` has **`1` high** (`zod`); `frontend/` has **`2` moderate, `1` high** (`@rollup/plugin-terser`, `workbox-build`, `serialize-javascript`).

---

## 4. Laboratory Reports & Verification Workflows

- **Verified via `step06.test.js` & unit tests:** Sample creation (`AdminSamplesPage.jsx`), traceability events, PDF report upload & versioning (`AdminReportsPage.jsx`), moderation queue (`AdminVerificationPage.jsx`: `pending_document_review` -> `verified_document` / `rejected`), `TestRecord` unit + `BDL`/`ND` preservation, and BIS IS 10500:2012 (Amd 1) evaluation (`4/4` unit tests pass). Live Atlas has `216` PHED labs and `0` live `Sample`/`TestRecord`/`Report` documents.

---

## 5. QR Source Identification

- **Verified via `step07.test.js` & QR unit tests (`4/4` pass):** `128-bit` `publicCode` generation, canonical URL validation (HTTPS in production), SVG/PNG rendering (`qrcode`), printable label (`PrintableQrLabel.jsx`), regenerate/replace/revoke lifecycle (`AdminQrCodesPage.jsx`), rejection of unverified/hidden sources, and public-only projection on `/s/:publicCode` (`PublicSourceQrPage.jsx`). Live Atlas has `0` `QrCodeRecord` documents.

---

## 6. Community Reporting, Testing Requests & Follow-Up

- **Verified via `step08.test.js`:** Public observation submission (`/report-issue`), hashed `CR-...` tracking token (`/track-request`) with PII redaction, testing request submission (`/request-testing`), `ExternalReferral` evidence & closure (`CLOSED_WITH_DOCUMENTED_RESPONSE`, `CLOSED_WITHOUT_EXTERNAL_CONFIRMATION`), and `4` `OfficialResource` links (JJM WQMIS, JJM Manual, BIS, NABL).
- **Limitations:** No automated SMS/email notification gateway configured; WaterSafe does not transmit submissions directly to PHED or JJM WQMIS.

---

## 7. Bengali Language & PWA Functionality

- **Bengali Localization (`translations.js`):** `208 / 208` EN/BN translation keys (`0` missing, `0` `\uFFFD` broken Unicode), `@fontsource/noto-sans-bengali` (`5.3.0`) bundled locally (`woff`/`woff2`), and technical units (`mg/L`, `μS/cm`) + `BIS IS 10500:2012` preserved.
- **PWA & Offline Caching (`vite-plugin-pwa`):** Generates `dist/sw.js` (`51` precached entries, `765.32 KiB`); `vite.config.js` enforces `NetworkOnly` on `/api/v1/auth`, `/api/v1/admin`, `/api/v1/reports`, `/api/v1/public/community-reports`, and `/api/v1/public/testing-requests`, while public source/standard `GET` routes use `NetworkFirst` (`24h` expiry).
