# WaterSafe Connect – Frontend

Bilingual (English and Bengali) React + Vite + Tailwind CSS v4 + React Leaflet frontend for **WaterSafe Connect**, a public-information platform for drinking-water quality records and source traceability in West Bengal, India.

## Tech Stack

- React 19 + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router (`react-router`)
- Lucide React (`lucide-react`)
- Leaflet + React Leaflet (`leaflet`, `react-leaflet`) with OpenStreetMap tiles

## Setup & Development

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Optional: copy `.env.example` to `.env` to customize `VITE_MAP_TILE_URL`.
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Lint & build for production:
   ```bash
   npm run lint
   npm run build
   ```

## Implemented Routes

- `/` — Home (hero, search, Nadia pilot map preview, how it works, modules, data sources, transparency)
- `/sources` — Explore Sources (Map & List discovery views, filters, layer controls, empty state)
- `/map` — Interactive Water Map (dedicated map explorer with 4 independent layers)
- `/sources/:sourceId` — Source Details (reserved provenance/testing layout + not-found state)
- `/learn` — Understand Results (BIS IS 10500:2012 parameter guide in EN/BN)
- `/laboratories` — Find Laboratories (search/district filter + empty state awaiting verified lab data)
- `/about` — About WaterSafe Connect
- `*` — 404 Not Found

## Documentation

- [01_PROJECT_AUDIT.md](../docs/01_PROJECT_AUDIT.md)
- [02_DATA_AND_GEOSPATIAL.md](../docs/02_DATA_AND_GEOSPATIAL.md)
