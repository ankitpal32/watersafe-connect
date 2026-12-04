import { AuditLog } from '../models/AuditLog.js';

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordHash',
  'sessionSecret',
  'csrfToken',
  'token',
  'cookie',
]);

function redactObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(redactObject);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.has(k)) continue;
    out[k] = typeof v === 'object' && v !== null ? redactObject(v) : v;
  }
  return out;
}

export async function recordAuditLog({
  actorId = null,
  action,
  entityType,
  entityId,
  changeSummary,
  previousValues = null,
  newValues = null,
  requestId = '',
}) {
  return AuditLog.create({
    actorId,
    action,
    entityType,
    entityId: String(entityId),
    changeSummary,
    previousValues: redactObject(previousValues),
    newValues: redactObject(newValues),
    timestamp: new Date(),
    requestId,
  });
}
