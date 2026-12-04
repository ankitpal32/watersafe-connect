import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
  port: Number(process.env.PORT || 5000),
  mongodbUri: process.env.MONGODB_URI || '',
  dbName: process.env.DB_NAME || 'watersafe_connect',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  publicAppUrl: process.env.PUBLIC_APP_URL || process.env.FRONTEND_URL || 'http://localhost:5173',
  sessionSecret: process.env.SESSION_SECRET || '',
  cookieDomain: process.env.COOKIE_DOMAIN || undefined,
  maxUploadSize: Number(process.env.MAX_UPLOAD_SIZE || 5 * 1024 * 1024),
  reportStoragePath: path.resolve(
    __dirname,
    '../..',
    process.env.REPORT_STORAGE_PATH || './storage/reports'
  ),
};

export function validateEnvironment() {
  if (!env.isTest && !env.mongodbUri) {
    throw new Error(
      'MONGODB_URI is required. Set it in backend/.env (e.g., mongodb://127.0.0.1:27017/watersafe_connect).'
    );
  }
  if (!env.isTest && (!env.sessionSecret || env.sessionSecret.length < 16)) {
    throw new Error(
      'SESSION_SECRET is required and must be at least 16 characters long.'
    );
  }
}
