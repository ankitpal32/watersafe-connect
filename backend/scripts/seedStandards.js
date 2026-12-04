import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { validateEnvironment } from '../src/config/environment.js';
import { WaterQualityStandard } from '../src/models/WaterQualityStandard.js';
import { BIS_AND_WHO_STANDARDS } from '../src/seeds/bisAndWhoStandards.js';

async function main() {
  validateEnvironment();
  await connectDatabase();
  try {
    for (const std of BIS_AND_WHO_STANDARDS) {
      await WaterQualityStandard.updateOne(
        { standardId: std.standardId },
        { $set: std },
        { upsert: true }
      );
    }
    const count = await WaterQualityStandard.countDocuments();
    console.log(`Seeded ${BIS_AND_WHO_STANDARDS.length} standards (total in DB: ${count}).`);
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error('Standards seed failed:', err.message);
  process.exit(1);
});
