import argon2 from 'argon2';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { validateEnvironment } from '../config/environment.js';
import { User } from '../models/User.js';

const DEMO_ADMIN = {
  name: 'WaterSafe Demo Admin',
  email: 'demo-admin@watersafe.local',
  password: 'DemoAdmin!2026',
  role: 'ADMIN',
  organization: 'WaterSafe Connect Prototype Demo',
  isActive: true,
};

export async function seedDemoUsers() {
  const passwordHash = await argon2.hash(DEMO_ADMIN.password);
  await User.findOneAndUpdate(
    { email: DEMO_ADMIN.email },
    {
      name: DEMO_ADMIN.name,
      email: DEMO_ADMIN.email,
      passwordHash,
      role: DEMO_ADMIN.role,
      organization: DEMO_ADMIN.organization,
      isActive: DEMO_ADMIN.isActive,
    },
    { upsert: true, new: true }
  );
  return DEMO_ADMIN.email;
}

if (process.argv[1]?.endsWith('demoUsers.js')) {
  validateEnvironment();
  await connectDatabase();
  try {
    const email = await seedDemoUsers();
    console.log(`[seed] Demo admin ready: ${email}`);
  } finally {
    await disconnectDatabase();
  }
}
