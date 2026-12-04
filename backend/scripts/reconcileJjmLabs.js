import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { validateEnvironment } from '../src/config/environment.js';
import { DataSource } from '../src/models/DataSource.js';
import { Laboratory } from '../src/models/Laboratory.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const JJM_LABS_PATH = path.join(ROOT_DIR, 'data/processed/jjm/wb-jjm-laboratories.json');

function normalizeName(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/sub[-\s]*district/g, 'subdistrict')
    .replace(/laboratory/g, 'lab')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function mapManagementCategory(type) {
  const t = String(type || '').toUpperCase();
  if (t.includes('NGO')) return 'NGO-Managed Laboratory';
  if (t.includes('WTP')) return 'WTP (Water Treatment Plant) Laboratory';
  if (t.includes('GOVT')) return 'PHED / Government-Managed Laboratory';
  return 'Official JJM / PHED Laboratory';
}

async function main() {
  validateEnvironment();
  const payload = JSON.parse(await fs.readFile(JJM_LABS_PATH, 'utf8'));
  const jjmLabs = payload.laboratories || [];

  await connectDatabase();
  try {
    const existingLabs = await Laboratory.find();
    const byNormName = new Map();
    for (const lab of existingLabs) {
      byNormName.set(normalizeName(lab.name), lab);
    }

    let reused = 0;
    let newlyImported = 0;
    let duplicatesSkipped = 0;
    const seenJjmIds = new Set();

    for (const item of jjmLabs) {
      const jjmKey = item.jjmLabId || `${normalizeName(item.name)}-${item.sn}`;
      if (seenJjmIds.has(jjmKey)) {
        duplicatesSkipped++;
        continue;
      }
      seenJjmIds.add(jjmKey);

      const norm = normalizeName(item.name);
      const matched = byNormName.get(norm);
      const mgmtCategory = mapManagementCategory(item.type);
      const params = Array.isArray(item.parameters) ? item.parameters : [];

      if (matched) {
        const updateFields = {
          address: item.address || matched.address,
          district: item.district || matched.district,
          jjmLabId: item.jjmLabId || matched.jjmLabId || '',
          jjmDistrictId: item.jjmDistrictId || matched.jjmDistrictId || '',
          parameterCount: item.paramCount || matched.parameterCount || params.length,
          phedManagementCategory: mgmtCategory,
          'contactInformation.website': matched.contactInformation?.website || payload.sourceUrl,
        };
        if (params.length > 0) {
          updateFields.accreditedParameters = params;
        }
        await Laboratory.updateOne({ _id: matched._id }, { $set: updateFields });
        reused++;
      } else {
        const laboratoryId = item.jjmLabId
          ? `JJM-WB-LAB-${item.jjmLabId}`
          : `JJM-WB-LAB-${String(item.sn).padStart(4, '0')}`;

        const existsById = await Laboratory.findOne({ laboratoryId }).select('_id');
        if (existsById) {
          reused++;
          await Laboratory.updateOne(
            { _id: existsById._id },
            {
              $set: {
                address: item.address,
                district: item.district || 'West Bengal',
                jjmLabId: item.jjmLabId || '',
                jjmDistrictId: item.jjmDistrictId || '',
                parameterCount: item.paramCount || params.length,
                phedManagementCategory: mgmtCategory,
                ...(params.length > 0 ? { accreditedParameters: params } : {}),
              },
            }
          );
          continue;
        }

        await Laboratory.create({
          laboratoryId,
          name: item.name,
          operator: 'Department of Drinking Water & Sanitation / WB PHED',
          address: item.address || `${item.district || 'West Bengal'}`,
          state: 'West Bengal',
          district: item.district || 'West Bengal',
          laboratoryCategory: item.type?.toUpperCase().includes('NGO') ? 'other' : 'government_phed',
          laboratoryType: 'phed_subdivision',
          phedManagementCategory: mgmtCategory,
          jjmLabId: item.jjmLabId || '',
          jjmDistrictId: item.jjmDistrictId || '',
          parameterCount: item.paramCount || params.length,
          accreditedParameters: params,
          locationStatus: 'LOCATION_UNVERIFIED',
          originalReference: payload.sourceUrl,
          verificationStatus: 'verified',
          contactInformation: { website: payload.sourceUrl },
          accreditation: {
            recognitionType: 'government_recognition',
            accreditationBody: 'JJM WQMIS / WB PHED',
            scopeVerificationSource: payload.sourceUrl,
            scopeVerificationDate: new Date(),
          },
        });
        newlyImported++;
      }
    }

    const totalLabs = await Laboratory.countDocuments();
    const missingCoords = await Laboratory.countDocuments({ 'location.coordinates.0': { $exists: false } });

    await DataSource.updateOne(
      { sourceId: 'JJM_WQMIS_WB_LABS_2026' },
      {
        $set: {
          category: 'laboratories',
          agency: 'JJM WQMIS / DDWS',
          datasetName: 'JJM WQMIS West Bengal Water-Testing Laboratories',
          datasetYear: '2026',
          catalogueUrl: payload.sourceUrl,
          resourceUrl: payload.sourceUrl,
          publisher: 'Department of Drinking Water & Sanitation, Ministry of Jal Shakti (GOI)',
          hostingOrganisation: 'JJM WQMIS (ejalshakti.gov.in)',
          declaredCoverage: 'West Bengal',
          downloadedAt: new Date(payload.fetchedAt),
          lastImportAt: new Date(),
          fileHash: payload.fileHash || '',
          attribution: 'Source: Jal Jeevan Mission WQMIS, Ministry of Jal Shakti, Govt. of India.',
          recordCount: jjmLabs.length,
          rejectedCount: 0,
          missingCoordinatesCount: missingCoords,
          failedImports: 0,
          validationStatus: 'partial_warnings',
          verificationStatus: 'official_published_dataset',
        },
      },
      { upsert: true }
    );

    console.log(
      JSON.stringify({
        jjmDiscovered: jjmLabs.length,
        reused,
        newlyImported,
        duplicatesSkipped,
        totalLabsInDb: totalLabs,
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
