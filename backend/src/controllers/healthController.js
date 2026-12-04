import { isDatabaseReady } from '../config/database.js';

export function getLiveHealth(_req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'watersafe-connect-api',
    timestamp: new Date().toISOString(),
  });
}

export function getReadyHealth(_req, res) {
  const dbReady = isDatabaseReady();
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? 'ready' : 'unavailable',
    database: dbReady ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
}
