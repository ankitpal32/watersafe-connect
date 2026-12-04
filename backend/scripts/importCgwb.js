import crypto from 'node:crypto';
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

const STATIONS_PATH = path.join(
  ROOT_DIR,
  'data/processed/cgwb/west-bengal-monitoring-stations.geojson'
);
const RECORDS_PATH = path.join(
  ROOT_DIR,
  'data/processed/cgwb/west-bengal-chemical-records.json'
);
const MANIFEST_PATH = path.join(ROOT_DIR, 'data/metadata/source-manifest.json');

async function fileExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  validateEnvironment();

  const [hasStations, hasRecords, hasManifest] = await Promise.all([
    fileExists(STATIONS_PATH),
    fileExists(RECORDS_PATH),
    fileExists(MANIFEST_PATH),
  ]);

  if (!hasStations || !hasRecords || !hasManifest) {
    console.error(
      'Validated Step 04 processed CGWB files were not found. Run the Python ingestion scripts first.'
    );
    process.exit(1);
  }

  await connectDatabase();

  try {
    const [stationsRaw, recordsRaw, manifestRaw] = await Promise.all([
      fs.readFile(STATIONS_PATH, 'utf8'),
      fs.readFile(RECORDS_PATH, 'utf8'),
      fs.readFile(MANIFEST_PATH, 'utf8'),
    ]);

    const stationsFc = JSON.parse(stationsRaw);
    const records = JSON.parse(recordsRaw);
    const manifest = JSON.parse(manifestRaw);
    const cgwbMeta =
      (manifest.datasets || []).find((d) =>
        String(d.datasetName || '').includes('Ground Water Quality')
      ) || {};

    const importBatchId = `CGWB-WB-${new Date().toISOString()}`;

    // 1. Upsert DataSource registry entry
    await DataSource.updateOne(
      { sourceId: 'CGWB_WB_CHEMICAL_1961_2025' },
      {
        $set: {
          agency: 'CGWB',
          datasetName:
            cgwbMeta.datasetName ||
            'Ground Water Quality (Manual - Chemical Parameters), CGWB, West Bengal',
          catalogueUrl: cgwbMeta.catalogueUrl || '',
          resourceUrl: cgwbMeta.resourceUrl || '',
          publisher: cgwbMeta.originalPublisher || 'Central Ground Water Board (CGWB)',
          hostingOrganisation:
            cgwbMeta.hostingPortal || 'National Water Data Portal (NWDP / NWIC)',
          declaredCoverage: cgwbMeta.claimedCoverage || '1961 - 2025',
          actualObservationDateRange: cgwbMeta.actualObservationDateRange || '',
          catalogueUpdateDate: cgwbMeta.catalogueUpdateDate || '',
          resourceUpdateDate: cgwbMeta.resourceUpdateDate || '',
          downloadedAt: cgwbMeta.downloadTimestamp
            ? new Date(cgwbMeta.downloadTimestamp)
            : null,
          fileHash: cgwbMeta.fileHashSha256 || '',
          licenceLabel: cgwbMeta.licenceLabel || 'Other (Open)',
          attribution:
            cgwbMeta.attribution ||
            'Source: Central Ground Water Board, National Water Data Portal.',
          processingVersion: manifest.processingScriptVersion || '1.0.0',
          recordCount: records.length,
          verificationStatus: 'official_published_dataset',
        },
      },
      { upsert: true }
    );

    // 2. Idempotent upsert of GroundwaterStation documents (never into WaterSource)
    const stationOps = (stationsFc.features || []).map((feat) => {
      const p = feat.properties || {};
      return {
        updateOne: {
          filter: { stationId: p.stationId },
          update: {
            $setOnInsert: {
              stationId: p.stationId,
              stationName: p.stationName,
              agency: p.agency || 'CGWB',
              district: p.district,
              districtCode: p.districtCode || '',
              block: p.block || '',
              village: p.village || '',
              location: feat.geometry,
              originalMetadata: {
                observationCount: p.observationCount,
                earliestObservationDate: p.earliestObservationDate,
                latestObservationDate: p.latestObservationDate,
                hasCoordinateConflict: Boolean(p.hasCoordinateConflict),
              },
              dataSource: 'Central Ground Water Board, National Water Data Portal',
              dataVerificationStatus: 'official_published_dataset',
            },
          },
          upsert: true,
        },
      };
    });

    const stationResult = stationOps.length
      ? await GroundwaterStation.bulkWrite(stationOps, { ordered: false })
      : { upsertedCount: 0 };

    // 3. Idempotent insert of GroundwaterObservation documents (never overwrite historical rows)
    const obsOps = records.map((rec) => {
      const rowHash = crypto
        .createHash('sha256')
        .update(
          JSON.stringify([
            rec.recordId,
            rec.stationId,
            rec.originalDate,
            rec.measurements,
          ])
        )
        .digest('hex');

      return {
        updateOne: {
          filter: {
            sourceDataset: rec.sourceDataset,
            sourceRowHash: rowHash,
          },
          update: {
            $setOnInsert: {
              recordId: rec.recordId,
              stationId: rec.stationId,
              observationDate: rec.observationDate
                ? new Date(rec.observationDate)
                : null,
              originalDate: rec.originalDate || '',
              sourceDataset: rec.sourceDataset,
              sourceResourceUrl: rec.sourceResourceUrl || '',
              sourceRowHash: rowHash,
              measurements: rec.measurements || [],
              importBatchId,
              importedAt: new Date(),
              processingVersion: manifest.processingScriptVersion || '1.0.0',
            },
          },
          upsert: true,
        },
      };
    });

    let insertedObs = 0;
    const chunkSize = 1000;
    for (let i = 0; i < obsOps.length; i += chunkSize) {
      const chunk = obsOps.slice(i, i + chunkSize);
      const res = await GroundwaterObservation.bulkWrite(chunk, { ordered: false });
      insertedObs += res.upsertedCount || 0;
    }

    const [totalStations, totalObs] = await Promise.all([
      GroundwaterStation.countDocuments(),
      GroundwaterObservation.countDocuments(),
    ]);

    console.log(
      JSON.stringify(
        {
          importBatchId,
          stationsInserted: stationResult.upsertedCount || 0,
          observationsInserted: insertedObs,
          duplicatesSkipped: records.length - insertedObs,
          totalStationsInDb: totalStations,
          totalObservationsInDb: totalObs,
        },
        null,
        2
      )
    );
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error('CGWB import failed:', err.message);
  process.exit(1);
});
