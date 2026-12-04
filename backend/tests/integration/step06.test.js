import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before, beforeEach } from 'node:test';
import argon2 from 'argon2';
import session from 'express-session';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET = 'step06-integration-test-secret-123456';

const tmpUploadDir = await fs.mkdtemp(path.join(os.tmpdir(), 'watersafe-step06-'));
process.env.REPORT_STORAGE_PATH = tmpUploadDir;

const { createApp } = await import('../../src/app.js');
const { Report } = await import('../../src/models/Report.js');
const { ReportVersion } = await import('../../src/models/ReportVersion.js');
const { Sample } = await import('../../src/models/Sample.js');
const { SampleTraceabilityEvent } = await import('../../src/models/SampleTraceabilityEvent.js');
const { TestRecord } = await import('../../src/models/TestRecord.js');
const { User } = await import('../../src/models/User.js');
const { VerificationReview } = await import('../../src/models/VerificationReview.js');
const { WaterQualityStandard } = await import('../../src/models/WaterQualityStandard.js');
const { WaterSource } = await import('../../src/models/WaterSource.js');
const { BIS_AND_WHO_STANDARDS } = await import('../../src/seeds/bisAndWhoStandards.js');

let mongod;
let app;

async function loginAs(agent, email, password) {
  const csrfRes = await agent.get('/api/v1/auth/csrf').expect(200);
  const loginRes = await agent
    .post('/api/v1/auth/login')
    .set('X-CSRF-Token', csrfRes.body.csrfToken)
    .send({ email, password })
    .expect(200);
  return { csrfToken: loginRes.body.csrfToken, user: loginRes.body.user };
}

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Promise.all([
    WaterSource.init(),
    Sample.init(),
    SampleTraceabilityEvent.init(),
    Report.init(),
    ReportVersion.init(),
    VerificationReview.init(),
    WaterQualityStandard.init(),
    User.init(),
  ]);
  app = createApp({ sessionStore: new session.MemoryStore() });
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    WaterSource.deleteMany({}),
    Sample.deleteMany({}),
    SampleTraceabilityEvent.deleteMany({}),
    Report.deleteMany({}),
    ReportVersion.deleteMany({}),
    VerificationReview.deleteMany({}),
    TestRecord.deleteMany({}),
    WaterQualityStandard.deleteMany({}),
  ]);

  await WaterQualityStandard.insertMany(BIS_AND_WHO_STANDARDS);

  const verifierHash = await argon2.hash('VerifierPass123!', { type: argon2.argon2id });
  const labHash = await argon2.hash('LabOperatorPass123!', { type: argon2.argon2id });

  await User.create([
    { name: 'Verifier', email: 'verifier@test.local', passwordHash: verifierHash, role: 'VERIFIER' },
    {
      name: 'Lab Op',
      email: 'lab@test.local',
      passwordHash: labHash,
      role: 'LAB_OPERATOR',
      laboratoryId: 'LAB-NAD-01',
    },
  ]);

  await WaterSource.create({
    sourceId: 'WSC-NAD-500',
    sourceName: 'Village Standpost',
    sourceType: 'piped_water_point',
    district: 'Nadia',
    identityVerificationStatus: 'verified',
  });
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
  await fs.rm(tmpUploadDir, { recursive: true, force: true });
});

test('Sample traceability, report versioning, verification queue, and public history', async () => {
  const labAgent = request.agent(app);
  const labSession = await loginAs(labAgent, 'lab@test.local', 'LabOperatorPass123!');

  // Reject sample for nonexistent WaterSource
  await labAgent
    .post('/api/v1/admin/samples')
    .set('X-CSRF-Token', labSession.csrfToken)
    .send({
      sourceId: 'NONEXISTENT-999',
      collectionDateTime: '2026-03-01',
      samplingOrganisation: 'Block Office',
      laboratoryId: 'LAB-NAD-01',
    })
    .expect(400);

  // Register sample for verified WaterSource
  const smpRes = await labAgent
    .post('/api/v1/admin/samples')
    .set('X-CSRF-Token', labSession.csrfToken)
    .send({
      sourceId: 'WSC-NAD-500',
      collectionDateTime: '2026-03-01',
      samplingOrganisation: 'Block Office',
      laboratoryId: 'LAB-NAD-01',
      requestedParameters: ['ARSENIC', 'IRON'],
    })
    .expect(201);

  const sampleId = smpRes.body.data.sampleId;
  assert.ok(sampleId.startsWith('WS-SMP-'));

  // Invalid status transition rejected
  await labAgent
    .post(`/api/v1/admin/samples/${sampleId}/events`)
    .set('X-CSRF-Token', labSession.csrfToken)
    .send({
      eventType: 'Analysis completed',
      nextStatus: 'Completed',
    })
    .expect(400);

  // Valid transition succeeds
  await labAgent
    .post(`/api/v1/admin/samples/${sampleId}/events`)
    .set('X-CSRF-Token', labSession.csrfToken)
    .send({
      eventType: 'Sample submitted to laboratory',
      nextStatus: 'Submitted to laboratory',
      organisation: 'Block Office',
    })
    .expect(201);

  // Upload original PDF report and issue a corrected version
  const up1 = await labAgent
    .post('/api/v1/admin/reports')
    .set('X-CSRF-Token', labSession.csrfToken)
    .field('associatedSourceId', 'WSC-NAD-500')
    .field('associatedSampleId', sampleId)
    .attach('reportFile', Buffer.from('%PDF-1.4\nOriginal'), 'orig.pdf')
    .expect(201);

  const rpt1 = up1.body.data.reportId;

  const ver2 = await labAgent
    .post(`/api/v1/admin/reports/${rpt1}/versions`)
    .set('X-CSRF-Token', labSession.csrfToken)
    .field('versionType', 'corrected')
    .field('correctionReason', 'Corrected unit typo in lab header')
    .attach('reportFile', Buffer.from('%PDF-1.4\nCorrected'), 'corr.pdf')
    .expect(201);

  assert.equal(ver2.body.data.revisionNumber, 2);
  assert.equal(ver2.body.data.supersedesReportId, rpt1);

  const rpt2 = ver2.body.data.reportId;

  // Verifier checks queue & approves rev 2
  const verifierAgent = request.agent(app);
  const verifierSession = await loginAs(verifierAgent, 'verifier@test.local', 'VerifierPass123!');

  const queue = await verifierAgent.get('/api/v1/admin/verification/queue').expect(200);
  assert.ok(queue.body.data.some((r) => r.reportId === rpt2));
  assert.ok(!queue.body.data.some((r) => r.reportId === rpt1));

  await verifierAgent
    .post(`/api/v1/admin/verification/${rpt2}/approve`)
    .set('X-CSRF-Token', verifierSession.csrfToken)
    .send({ reason: 'All metadata and PDF verified', isPublic: true })
    .expect(200);

  // Public standards & source history endpoints work
  const stds = await request(app).get('/api/v1/standards/parameters/ARSENIC').expect(200);
  assert.equal(stds.body.data.length, 2); // BIS + WHO

  const hist = await request(app).get('/api/v1/sources/WSC-NAD-500/history').expect(200);
  assert.equal(hist.body.data.sourceId, 'WSC-NAD-500');
});
