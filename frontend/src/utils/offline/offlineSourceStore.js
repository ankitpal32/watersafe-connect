const OFFLINE_SOURCES_KEY = 'watersafe_offline_public_sources_v1';
const MAX_RECORDS = 25;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function readStore() {
  try {
    const raw = localStorage.getItem(OFFLINE_SOURCES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    const now = Date.now();
    const cleaned = {};
    for (const [key, entry] of Object.entries(parsed)) {
      if (entry && entry.retrievedAt && now - entry.retrievedAt <= MAX_AGE_MS) {
        cleaned[key] = entry;
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

function writeStore(data) {
  try {
    const entries = Object.entries(data)
      .sort((a, b) => (b[1].retrievedAt || 0) - (a[1].retrievedAt || 0))
      .slice(0, MAX_RECORDS);
    localStorage.setItem(OFFLINE_SOURCES_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore quota errors cleanly
  }
}

/**
 * Save ONLY publicly approved source metadata & verified test summary (no private data).
 */
export function savePublicSourceOffline(key, publicPayload) {
  if (!key || !publicPayload?.source) return;
  const store = readStore();
  store[key] = {
    retrievedAt: Date.now(),
    payload: {
      source: {
        sourceId: publicPayload.source.sourceId,
        sourceName: publicPayload.source.sourceName,
        sourceType: publicPayload.source.sourceType,
        district: publicPayload.source.district,
        block: publicPayload.source.block || '',
        village: publicPayload.source.village || '',
        identityVerificationStatus: publicPayload.source.identityVerificationStatus,
        operationalStatus: publicPayload.source.operationalStatus,
      },
      latestTest: publicPayload.latestTest || null,
      latestLaboratory: publicPayload.latestLaboratory || null,
      historyCount: publicPayload.historyCount || 0,
    },
  };
  writeStore(store);
}

export function getOfflinePublicSource(key) {
  const store = readStore();
  return store[key] || null;
}

export function listOfflinePublicSources() {
  const store = readStore();
  return Object.entries(store).map(([key, entry]) => ({
    key,
    retrievedAt: entry.retrievedAt,
    ...entry.payload,
  }));
}

export function clearOfflinePublicSources() {
  try {
    localStorage.removeItem(OFFLINE_SOURCES_KEY);
  } catch {
    // Ignore
  }
}
