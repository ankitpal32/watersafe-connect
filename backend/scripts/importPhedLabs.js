import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { validateEnvironment } from '../src/config/environment.js';
import { DataSource } from '../src/models/DataSource.js';
import { Laboratory } from '../src/models/Laboratory.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const LABS_JSON_PATH = path.join(ROOT_DIR, 'data/processed/phed/wb-phed-laboratories.json');

async function main() {
  validateEnvironment();
  const raw = await fs.readFile(LABS_JSON_PATH, 'utf8');
  const payload = JSON.parse(raw);
  const labs = payload.laboratories || [];

  await connectDatabase();
  try {
    let imported = 0;
    let nablAccredited = 0;
    let recognized = 0;

    for (const item of labs) {
      const laboratoryId = `WBPHE-LAB-${String(item.slNo).padStart(4, '0')}`;
      const isNabl = item.recognitionType === 'nabl_accredited';
      if (isNabl) nablAccredited++;
      else recognized++;

      await Laboratory.updateOne(
        { laboratoryId },
        {
          $set: {
            laboratoryId,
            name: item.name,
            operator: 'Public Health Engineering Department (WB PHED)',
            address: `${item.district}, West Bengal (Address & GPS coordinates not published in PHED summary directory)`,
            state: 'West Bengal',
            district: item.district,
            laboratoryCategory: 'government_phed',
            laboratoryType: isNabl ? 'nabl_accredited' : 'phed_subdivision',
            phedManagementCategory: 'Official PHED Directory (PHE/NGO)',
            locationStatus: 'LOCATION_UNVERIFIED',
            originalReference: payload.sourceUrl,
            verificationStatus: 'verified',
            contactInformation: {
              website: payload.sourceUrl,
            },
            accreditation: {
              recognitionType: item.recognitionType,
              accreditationBody: isNabl ? 'NABL / WB PHED' : 'WB PHED',
              scopeVerificationSource: payload.sourceUrl,
              scopeVerificationDate: new Date(),
            },
            isVerified: true,
          },
          // Do NOT set location.coordinates since official directory omits GPS
        },
        { upsert: true }
      );
      imported++;
    }

    await DataSource.updateOne(
      { sourceId: 'WBPHE_NABL_LAB_LIST_2026' },
      {
        $set: {
          category: 'laboratories',
          agency: 'WB PHED',
          datasetName: 'WB PHED NABL Accredited & Recognized Water-Testing Laboratories',
          datasetYear: '2026',
          catalogueUrl: payload.sourceUrl,
          resourceUrl: payload.downloadUrl,
          publisher: 'Public Health Engineering Department, Govt. of West Bengal',
          hostingOrganisation: 'WB PHED (maps.wbphed.gov.in)',
          declaredCoverage: 'West Bengal',
          downloadedAt: new Date(),
          lastImportAt: new Date(),
          fileHash: payload.fileHash,
          attribution: 'Source: Public Health Engineering Department, Govt. of West Bengal.',
          recordCount: imported,
          rejectedCount: 0,
          missingCoordinatesCount: imported,
          failedImports: 0,
          validationStatus: 'partial_warnings',
          verificationStatus: 'official_published_dataset',
        },
      },
      { upsert: true }
    );

    console.log(
      `Imported ${imported} WB PHED laboratories (${nablAccredited} NABL Accredited, ${recognized} Recognized; ${imported} without verified GPS coordinates).`
    );
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
