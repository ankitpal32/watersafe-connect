import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { validateEnvironment } from '../src/config/environment.js';
import { DataSource } from '../src/models/DataSource.js';
import { GroundwaterObservation } from '../src/models/GroundwaterObservation.js';
import { GroundwaterStation } from '../src/models/GroundwaterStation.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const JSON_PATH = path.join(ROOT_DIR, 'data/processed/cgwb/west-bengal-gwq-2024.json');

async function main() {
  validateEnvironment();
  const payload = JSON.parse(await fs.readFile(JSON_PATH, 'utf8'));
  const stations = payload.stations || [];
  const records = payload.records || [];

  await connectDatabase();
  try {
    const batchId = `NWIC-WB-2024-${new Date().toISOString()}`;

    await DataSource.updateOne(
      { sourceId: 'NWIC_WB_GWQ_2024' },
      {
        $set: {
          category: 'cgwb_groundwater',
          agency: 'CGWB / NWIC',
          datasetName: 'Ground Water Quality Manual West Bengal 2024',
          datasetYear: '2024',
          catalogueUrl: 'https://nwdp.nwic.gov.in/',
          resourceUrl: payload.sourceUrl,
          publisher: 'National Water Informatics Centre (NWIC) / WB Groundwater Dept',
          hostingOrganisation: 'National Water Data Portal (nwdp.nwic.gov.in)',
          declaredCoverage: 'West Bengal (2024)',
          actualObservationDateRange: '2024-04-01 to 2024-12-31',
          downloadedAt: new Date(),
          lastImportAt: new Date(),
          fileHash: payload.fileHash,
          attribution: 'Source: National Water Data Portal (NWIC), Ministry of Jal Shakti.',
          recordCount: records.length,
          rejectedCount: payload.rejectedCoords || 0,
          missingCoordinatesCount: payload.missingCoords || 0,
          failedImports: (payload.rejectedCoords || 0) + (payload.missingCoords || 0),
          validationStatus: payload.rejectedCoords || payload.missingCoords ? 'partial_warnings' : 'validated',
          verificationStatus: 'official_published_dataset',
        },
      },
      { upsert: true }
    );

    const stationOps = stations.map((s) => ({
      updateOne: {
        filter: { stationId: s.stationId },
        update: {
          $set: {
            stationId: s.stationId,
            stationName: s.stationName,
            agency: 'CGWB / NWIC (2024)',
            district: s.district,
            block: s.block,
            village: s.village,
            location: { type: 'Point', coordinates: [s.longitude, s.latitude] },
            dataSource: 'National Water Data Portal (NWIC) 2024',
            dataVerificationStatus: 'official_published_dataset',
            originalMetadata: { observationCount: s.observationCount, datasetYear: '2024' },
          },
        },
        upsert: true,
      },
    }));
    if (stationOps.length) await GroundwaterStation.bulkWrite(stationOps, { ordered: false });

    const obsOps = records.map((r) => ({
      updateOne: {
        filter: { sourceRowHash: r.sourceRowHash },
        update: {
          $setOnInsert: {
            recordId: r.recordId,
            stationId: r.stationId,
            observationDate: new Date(r.observationDate),
            originalDate: r.originalDate,
            measurements: r.measurements,
            sourceDataset: 'NWIC_WB_GWQ_2024',
            sourceResourceUrl: payload.sourceUrl,
            sourceRowHash: r.sourceRowHash,
            importBatchId: batchId,
            importedAt: new Date(),
          },
        },
        upsert: true,
      },
    }));
    let inserted = 0;
    for (let i = 0; i < obsOps.length; i += 500) {
      const res = await GroundwaterObservation.bulkWrite(obsOps.slice(i, i + 500), { ordered: false });
      inserted += res.upsertedCount || 0;
    }

    console.log(JSON.stringify({
      stationsUpserted: stations.length,
      observationsInserted: inserted,
      totalStationsInDb: await GroundwaterStation.countDocuments(),
      totalObservationsInDb: await GroundwaterObservation.countDocuments(),
    }));
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
