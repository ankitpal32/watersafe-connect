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
process.env.SESSION_SECRET = 'integration-test-session-secret-123456';

const tmpUploadDir = await fs.mkdtemp(path.join(os.tmpdir(), 'watersafe-reports-'));
process.env.REPORT_STORAGE_PATH = tmpUploadDir;

const { createApp } = await import('../../src/app.js');
const { AuditLog } = await import('../../src/models/AuditLog.js');
const { GroundwaterStation } = await import('../../src/models/GroundwaterStation.js');
const { GroundwaterObservation } = await import('../../src/models/GroundwaterObservation.js');
const { Laboratory } = await import('../../src/models/Laboratory.js');
const { SourceRequest } = await import('../../src/models/SourceRequest.js');
const { TestRecord } = await import('../../src/models/TestRecord.js');
const { User } = await import('../../src/models/User.js');
const { WaterSource } = await import('../../src/models/WaterSource.js');

let mongod;
let app;

async function loginAs(agent, email, password) {
  const csrfRes = await agent.get('/api/v1/auth/csrf').expect(200);
  const csrfToken = csrfRes.body.csrfToken;
  const loginRes = await agent
    .post('/api/v1/auth/login')
    .set('X-CSRF-Token', csrfToken)
    .send({ email, password })
    .expect(200);
  return { csrfToken: loginRes.body.csrfToken, user: loginRes.body.user };
}

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Promise.all([
    WaterSource.init(),
    GroundwaterStation.init(),
    GroundwaterObservation.init(),
    Laboratory.init(),
    TestRecord.init(),
    User.init(),
  ]);
  app = createApp({ sessionStore: new session.MemoryStore() });
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    WaterSource.deleteMany({}),
    GroundwaterStation.deleteMany({}),
    GroundwaterObservation.deleteMany({}),
    Laboratory.deleteMany({}),
    TestRecord.deleteMany({}),
    SourceRequest.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);

  const adminHash = await argon2.hash('AdminStrongPass123!', { type: argon2.argon2id });
  const verifierHash = await argon2.hash('VerifierPass123!', { type: argon2.argon2id });
  const labHash = await argon2.hash('LabOperatorPass123!', { type: argon2.argon2id });

  await User.create([
    { name: 'Admin', email: 'admin@test.local', passwordHash: adminHash, role: 'ADMIN' },
    { name: 'Verifier', email: 'verifier@test.local', passwordHash: verifierHash, role: 'VERIFIER' },
    {
      name: 'Lab Op',
      email: 'lab@test.local',
      passwordHash: labHash,
      role: 'LAB_OPERATOR',
      laboratoryId: 'LAB-WB-01',
    },
  ]);
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
  await fs.rm(tmpUploadDir, { recursive: true, force: true });
});

test('Health endpoints report live and database readiness', async () => {
  const live = await request(app).get('/api/v1/health/live').expect(200);
  assert.equal(live.body.status, 'ok');

  const ready = await request(app).get('/api/v1/health/ready').expect(200);
  assert.equal(ready.body.status, 'ready');
});

test('Authentication, CSRF, RBAC, and Source/Test/Report verification workflows', async () => {
  const publicAgent = request.agent(app);

  // Unauthenticated admin access rejected
  await publicAgent.get('/api/v1/admin/overview').expect(401);

  // Missing CSRF on login rejected
  await publicAgent
    .post('/api/v1/auth/login')
    .send({ email: 'admin@test.local', password: 'AdminStrongPass123!' })
    .expect(403);

  // Invalid password rejected
  const csrfInit = await publicAgent.get('/api/v1/auth/csrf').expect(200);
  await publicAgent
    .post('/api/v1/auth/login')
    .set('X-CSRF-Token', csrfInit.body.csrfToken)
    .send({ email: 'admin@test.local', password: 'WrongPassword' })
    .expect(401);

  // Admin creates & verifies a WaterSource (hidden locationVisibility)
  const adminAgent = request.agent(app);
  const adminSession = await loginAs(adminAgent, 'admin@test.local', 'AdminStrongPass123!');

  await adminAgent
    .post('/api/v1/admin/sources')
    .set('X-CSRF-Token', adminSession.csrfToken)
    .send({
      sourceId: 'WSC-NAD-101',
      sourceName: 'Primary School Tube Well',
      sourceType: 'public_tube_well',
      district: 'Nadia',
      block: 'Krishnanagar-I',
      coordinates: { latitude: 23.4012, longitude: 88.5012 },
      locationVisibility: 'hidden',
    })
    .expect(201);

  // Pending source is NOT visible on public /sources
  const beforeVerify = await publicAgent.get('/api/v1/sources').expect(200);
  assert.equal(beforeVerify.body.data.length, 0);

  // Verifier approves the source
  const verifierAgent = request.agent(app);
  const verifierSession = await loginAs(verifierAgent, 'verifier@test.local', 'VerifierPass123!');

  await verifierAgent
    .post('/api/v1/admin/sources/WSC-NAD-101/verify')
    .set('X-CSRF-Token', verifierSession.csrfToken)
    .send({ decision: 'verified', notes: 'Verified against registry' })
    .expect(200);

  // Now visible publicly, but hidden coordinates must NOT leak
  const afterVerify = await publicAgent.get('/api/v1/sources/WSC-NAD-101').expect(200);
  assert.equal(afterVerify.body.data.sourceId, 'WSC-NAD-101');
  assert.equal(afterVerify.body.data.location, null);

  // Lab operator submits a TestRecord, cannot self-verify or create WaterSource
  const labAgent = request.agent(app);
  const labSession = await loginAs(labAgent, 'lab@test.local', 'LabOperatorPass123!');

  await labAgent
    .post('/api/v1/admin/sources')
    .set('X-CSRF-Token', labSession.csrfToken)
    .send({
      sourceId: 'WSC-NAD-999',
      sourceName: 'Unauthorized',
      sourceType: 'public_tube_well',
      district: 'Nadia',
    })
    .expect(403);

  await labAgent
    .post('/api/v1/admin/tests')
    .set('X-CSRF-Token', labSession.csrfToken)
    .send({
      testId: 'TST-NAD-001',
      sourceId: 'WSC-NAD-101',
      collectionDate: '2025-03-01',
      laboratoryId: 'LAB-WB-01',
      originalSource: 'District Lab Nadia',
      measurements: [
        {
          parameter: 'Arsenic',
          originalValue: '0.008',
          numericValue: 0.008,
          originalUnit: 'mg/L',
          interpretationStatus: 'within_acceptable',
        },
      ],
    })
    .expect(201);

  await labAgent
    .patch('/api/v1/admin/tests/TST-NAD-001/verify')
    .set('X-CSRF-Token', labSession.csrfToken)
    .send({ decision: 'verified' })
    .expect(403);

  // Verifier approves test record
  await verifierAgent
    .patch('/api/v1/admin/tests/TST-NAD-001/verify')
    .set('X-CSRF-Token', verifierSession.csrfToken)
    .send({ decision: 'verified' })
    .expect(200);

  const publicTests = await publicAgent.get('/api/v1/sources/WSC-NAD-101/tests').expect(200);
  assert.equal(publicTests.body.data.length, 1);

  // PDF upload validation: reject fake PDF signature
  await labAgent
    .post('/api/v1/admin/reports')
    .set('X-CSRF-Token', labSession.csrfToken)
    .attach('reportFile', Buffer.from('NOT-A-PDF-FILE'), 'fake.pdf')
    .expect(400);

  // Valid PDF upload enters pending & is forbidden to public until verified+public
  const uploadRes = await labAgent
    .post('/api/v1/admin/reports')
    .set('X-CSRF-Token', labSession.csrfToken)
    .field('associatedSourceId', 'WSC-NAD-101')
    .field('associatedTestId', 'TST-NAD-001')
    .attach('reportFile', Buffer.from('%PDF-1.4\n%Valid test PDF'), 'lab-report.pdf')
    .expect(201);

  const reportId = uploadRes.body.data.reportId;
  assert.equal(uploadRes.body.data.verificationStatus, 'pending');
  assert.equal(uploadRes.body.data.storagePath, undefined);

  await publicAgent.get(`/api/v1/reports/${reportId}/download`).expect(403);

  await verifierAgent
    .patch(`/api/v1/admin/reports/${reportId}/verify`)
    .set('X-CSRF-Token', verifierSession.csrfToken)
    .send({ decision: 'verified', isPublic: true })
    .expect(200);

  await publicAgent.get(`/api/v1/reports/${reportId}/download`).expect(200);

  // Audit logs recorded for admin/verifier/lab actions
  const logs = await adminAgent.get('/api/v1/admin/audit-logs').expect(200);
  assert.ok(logs.body.data.length >= 4);
});

test('Public source requests enter moderation and CGWB stations stay separate from WaterSource', async () => {
  const publicAgent = request.agent(app);
  const csrf = await publicAgent.get('/api/v1/auth/csrf').expect(200);

  const reqRes = await publicAgent
    .post('/api/v1/source-requests')
    .set('X-CSRF-Token', csrf.body.csrfToken)
    .send({
      proposedSourceType: 'public_handpump',
      administrativeLocation: { district: 'Nadia', village: 'Tehatta' },
      description: 'Public handpump near primary health centre.',
    })
    .expect(201);

  assert.equal(reqRes.body.data.moderationStatus, 'pending');
  const sources = await publicAgent.get('/api/v1/sources').expect(200);
  assert.equal(sources.body.data.length, 0);

  await GroundwaterStation.create({
    stationId: 'CGWB-WB-320-KRISHNANAGAR',
    stationName: 'Krishnanagar',
    agency: 'CGWB',
    district: 'Nadia',
    location: { type: 'Point', coordinates: [88.5, 23.4] },
    dataSource: 'CGWB',
  });

  const gw = await publicAgent.get('/api/v1/groundwater/stations?district=Nadia').expect(200);
  assert.equal(gw.body.data.length, 1);
  const ws = await publicAgent.get('/api/v1/sources').expect(200);
  assert.equal(ws.body.data.length, 0);
});
