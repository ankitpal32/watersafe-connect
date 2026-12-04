import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { validateEnvironment } from '../src/config/environment.js';
import { OfficialResource } from '../src/models/OfficialResource.js';
import { OFFICIAL_RESOURCES_SEED } from '../src/seeds/officialResources.js';

async function main() {
  validateEnvironment();
  await connectDatabase();
  try {
    for (const resItem of OFFICIAL_RESOURCES_SEED) {
      await OfficialResource.updateOne(
        { resourceId: resItem.resourceId },
        { $set: resItem },
        { upsert: true }
      );
    }
    const total = await OfficialResource.countDocuments();
    console.log(`Seeded ${OFFICIAL_RESOURCES_SEED.length} official resources (total in DB: ${total}).`);
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error('Official resources seed failed:', err.message);
  process.exit(1);
});
