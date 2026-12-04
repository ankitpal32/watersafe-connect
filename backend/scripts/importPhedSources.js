import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { validateEnvironment } from '../src/config/environment.js';
import { DataSource } from '../src/models/DataSource.js';
import { WaterSource } from '../src/models/WaterSource.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const PHED_SOURCES_PATH = path.join(ROOT_DIR, 'data/processed/phed/wb-phed-wqmis-sources.json');

function mapSourceType(category) {
  const c = String(category || '').toUpperCase();
  if (c.includes('HANDPUMP') || c.includes('TARAPUMP')) return 'public_handpump';
  if (c.includes('TUBEWELL') || c.includes('TUBE WELL')) return 'public_tube_well';
  if (c.includes('STAND POST') || c.includes('SAJAL DHARA')) return 'public_tap';
  if (c.includes('PUMP HOUSE') || c.includes('PWSS') || c.includes('PIPED')) return 'piped_water_point';
  if (c.includes('DUGWELL') || c.includes('SPRING') || c.includes('COMMUNITY')) return 'community_water_point';
  return 'other_documented_source';
}

function mapOperationalStatus(workingStatus) {
  const w = String(workingStatus || '').toUpperCase();
  if (w === 'WORKING') return 'officially_confirmed_functional';
  if (w.includes('NOT WORKING')) return 'officially_confirmed_nonfunctional';
  return 'unknown';
}

function toTitleCase(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

async function main() {
  validateEnvironment();
  const payload = JSON.parse(await fs.readFile(PHED_SOURCES_PATH, 'utf8'));
  const items = payload.sources || [];

  await connectDatabase();
  try {
    let imported = 0;
    let updated = 0;
    let rejected = 0;

    for (const item of items) {
      if (!item.phedSourceId || !item.district) {
        rejected++;
        continue;
      }

      const sourceId = `WBPHE-SRC-${item.phedSourceId}`;
      const sourceName =
        [item.nearestLocation, item.village, item.sourceCategory]
          .filter(Boolean)
          .map(toTitleCase)
          .join(' — ') || sourceId;

      const existing = await WaterSource.findOne({ sourceId }).select('_id');

      const doc = {
        sourceId,
        sourceName: sourceName.slice(0, 200),
        sourceType: mapSourceType(item.sourceCategory),
        description: [
          item.scheme ? `Scheme: ${item.scheme}` : '',
          item.sourceSite ? `Site: ${item.sourceSite}` : '',
          item.platformStatus ? `Platform: ${item.platformStatus}` : '',
          item.surveyedOn ? `Surveyed: ${item.surveyedOn}` : '',
        ]
          .filter(Boolean)
          .join(' | '),
        agency: 'WB PHED',
        administrativeArea: 'West Bengal',
        district: toTitleCase(item.district),
        districtCode: item.districtCode || '',
        block: toTitleCase(item.block),
        gramPanchayat: toTitleCase(item.panchayat),
        village: toTitleCase(item.village),
        locality: toTitleCase(item.habitation || item.nearestLocation),
        locationVisibility: 'approximate',
        identityVerificationStatus: 'verified',
        operationalStatus: mapOperationalStatus(item.workingStatus),
        recordOrigin: 'phed_wqmis',
        sourceReference: `${payload.sourceUrl} (Source ID: ${item.phedSourceId})`,
        verifiedAt: new Date(),
      };

      await WaterSource.updateOne({ sourceId }, { $set: doc }, { upsert: true });
      if (existing) updated++;
      else imported++;
    }

    const totalSources = await WaterSource.countDocuments();
    const missingCoords = await WaterSource.countDocuments({ 'location.coordinates.0': { $exists: false } });

    await DataSource.updateOne(
      { sourceId: 'WBPHE_WQMIS_SOURCES_2026' },
      {
        $set: {
          category: 'public_sources',
          agency: 'WB PHED WQMIS',
          datasetName: 'WB PHED WQMIS Public Drinking-Water Sources (Nadia & Uttar Dinajpur)',
          datasetYear: '2026',
          catalogueUrl: payload.sourceUrl,
          resourceUrl: payload.sourceUrl,
          publisher: 'Public Health Engineering Department, Govt. of West Bengal',
          hostingOrganisation: 'WB PHED WQMIS (maps.wbphed.gov.in)',
          declaredCoverage: 'West Bengal (Nadia & Uttar Dinajpur blocks)',
          downloadedAt: new Date(payload.fetchedAt),
          lastImportAt: new Date(),
          fileHash: payload.fileHash || '',
          attribution: 'Source: Public Health Engineering Department (WB PHED WQMIS), Govt. of West Bengal.',
          recordCount: totalSources,
          rejectedCount: rejected,
          missingCoordinatesCount: missingCoords,
          failedImports: rejected,
          validationStatus: 'partial_warnings',
          verificationStatus: 'official_published_dataset',
        },
      },
      { upsert: true }
    );

    console.log(
      JSON.stringify({
        discovered: items.length,
        newlyImported: imported,
        reusedOrUpdated: updated,
        rejected,
        totalSourcesInDb: totalSources,
        missingCoords,
      })
    );
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
