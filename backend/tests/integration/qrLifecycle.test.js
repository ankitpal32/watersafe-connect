import assert from 'node:assert/strict';
import test, { after, before, beforeEach } from 'node:test';
import argon2 from 'argon2';
import session from 'express-session';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET = 'step07-qr-integration-secret-123456';
process.env.PUBLIC_APP_URL = 'https://watersafe.example.org';

const { createApp } = await import('../../src/app.js');
const { AuditLog } = await import('../../src/models/AuditLog.js');
const { Laboratory } = await import('../../src/models/Laboratory.js');
const { QRCodeRecord } = await import('../../src/models/QRCodeRecord.js');
const { TestRecord } = await import('../../src/models/TestRecord.js');
const { User } = await import('../../src/models/User.js');
const { WaterSource } = await import('../../src/models/WaterSource.js');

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
    User.init(),
    WaterSource.init(),
    QRCodeRecord.init(),
    TestRecord.init(),
    Laboratory.init(),
    AuditLog.init(),
  ]);
  app = createApp({ sessionStore: new session.MemoryStore() });
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    WaterSource.deleteMany({}),
    QRCodeRecord.deleteMany({}),
    TestRecord.deleteMany({}),
    Laboratory.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);

  const adminHash = await argon2.hash('AdminStrongPass123!', { type: argon2.argon2id });
  const verifierHash = await argon2.hash('VerifierPass123!', { type: argon2.argon2id });

  await User.create([
    { name: 'Admin', email: 'admin@test.local', passwordHash: adminHash, role: 'ADMIN' },
    { name: 'Verifier', email: 'verifier@test.local', passwordHash: verifierHash, role: 'VERIFIER' },
  ]);

  await WaterSource.create([
    {
      sourceId: 'WSC-NAD-QR1',
      sourceName: 'Verified Community Standpost',
      sourceType: 'piped_water_point',
      district: 'Nadia',
      block: 'Krishnanagar-I',
      location: { type: 'Point', coordinates: [88.55, 23.47] },
      locationVisibility: 'approximate',
      identityVerificationStatus: 'verified',
    },
    {
      sourceId: 'WSC-NAD-UNVER',
      sourceName: 'Unverified Source',
      sourceType: 'public_tube_well',
      district: 'Nadia',
      identityVerificationStatus: 'pending',
    },
  ]);

  await Laboratory.create({
    laboratoryId: 'LAB-NAD-01',
    name: 'Nadia District Water Testing Lab',
    district: 'Nadia',
    laboratoryType: 'phed_district',
    verificationStatus: 'verified',
  });

  await TestRecord.create([
    {
      testId: 'TST-QR-VERIFIED',
      sourceId: 'WSC-NAD-QR1',
      collectionDate: new Date('2026-02-15'),
      laboratoryId: 'LAB-NAD-01',
      originalSource: 'PHED Nadia',
      verificationStatus: 'verified',
      measurements: [
        {
          parameter: 'Arsenic',
          originalValue: '0.006',
          numericValue: 0.006,
          originalUnit: 'mg/L',
          interpretationStatus: 'within_acceptable',
        },
      ],
    },
    {
      testId: 'TST-QR-PENDING',
      sourceId: 'WSC-NAD-QR1',
      collectionDate: new Date('2026-03-01'),
      laboratoryId: 'LAB-NAD-01',
      originalSource: 'PHED Nadia',
      verificationStatus: 'pending',
      measurements: [
        {
          parameter: 'Iron',
          originalValue: '1.5',
          numericValue: 1.5,
          originalUnit: 'mg/L',
          interpretationStatus: 'exceeds_permissible',
        },
      ],
    },
  ]);
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

test('QR eligibility, permissions, downloads, public projection, regenerate, replace, and revoke', async () => {
  const publicAgent = request.agent(app);
  const verifierAgent = request.agent(app);
  const adminAgent = request.agent(app);

  // Unauthenticated & non-admin generation rejected
  await publicAgent.post('/api/v1/admin/sources/WSC-NAD-QR1/qr').expect(401);
  const verifierSession = await loginAs(verifierAgent, 'verifier@test.local', 'VerifierPass123!');
  await verifierAgent
    .post('/api/v1/admin/sources/WSC-NAD-QR1/qr')
    .set('X-CSRF-Token', verifierSession.csrfToken)
    .expect(403);

  const adminSession = await loginAs(adminAgent, 'admin@test.local', 'AdminStrongPass123!');

  // Unverified source rejected
  await adminAgent
    .post('/api/v1/admin/sources/WSC-NAD-UNVER/qr')
    .set('X-CSRF-Token', adminSession.csrfToken)
    .expect(400);

  // Eligible source generates QR
  const genRes = await adminAgent
    .post('/api/v1/admin/sources/WSC-NAD-QR1/qr')
    .set('X-CSRF-Token', adminSession.csrfToken)
    .expect(201);

  const qr1 = genRes.body.data;
  assert.ok(genRes.body.svg.includes('<svg'));
  assert.match(qr1.publicCode, /^[a-f0-9]{32}$/);

  // Duplicate active QR rejected
  await adminAgent
    .post('/api/v1/admin/sources/WSC-NAD-QR1/qr')
    .set('X-CSRF-Token', adminSession.csrfToken)
    .expect(409);

  // PNG & SVG download work, invalid format rejected
  await adminAgent
    .get(`/api/v1/admin/qr-codes/${qr1.qrId}/download?format=png`)
    .expect(200)
    .expect('Content-Type', /image\/png/);
  await adminAgent
    .get(`/api/v1/admin/qr-codes/${qr1.qrId}/download?format=svg`)
    .expect(200)
    .expect('Content-Type', /image\/svg\+xml/);
  await adminAgent
    .get(`/api/v1/admin/qr-codes/${qr1.qrId}/download?format=jpg`)
    .expect(400);

  // Public resolution returns verified test only (never pending test or private internals)
  const pubRes = await publicAgent
    .get(`/api/v1/public/sources/${qr1.publicCode}`)
    .expect(200);
  assert.equal(pubRes.body.active, true);
  assert.equal(pubRes.body.source.sourceId, 'WSC-NAD-QR1');
  assert.equal(pubRes.body.latestTest.testId, 'TST-QR-VERIFIED');
  assert.equal(pubRes.body.historyCount, 1);

  // Regenerate keeps same publicCode
  const regenRes = await adminAgent
    .post(`/api/v1/admin/qr-codes/${qr1.qrId}/regenerate`)
    .set('X-CSRF-Token', adminSession.csrfToken)
    .expect(200);
  assert.equal(regenRes.body.data.publicCode, qr1.publicCode);
  assert.equal(regenRes.body.data.generationVersion, 2);

  // Replace creates new publicCode and marks old QR replaced
  const repRes = await adminAgent
    .post(`/api/v1/admin/qr-codes/${qr1.qrId}/replace`)
    .set('X-CSRF-Token', adminSession.csrfToken)
    .send({ reason: 'Physical label damaged by rain' })
    .expect(201);

  const qr2 = repRes.body.data;
  assert.notEqual(qr2.publicCode, qr1.publicCode);

  const oldPub = await publicAgent
    .get(`/api/v1/public/sources/${qr1.publicCode}`)
    .expect(200);
  assert.equal(oldPub.body.active, false);
  assert.equal(oldPub.body.qrStatus, 'replaced');

  // Revoke marks QR revoked
  await adminAgent
    .post(`/api/v1/admin/qr-codes/${qr2.qrId}/revoke`)
    .set('X-CSRF-Token', adminSession.csrfToken)
    .send({ reason: 'Source decommissioned' })
    .expect(200);

  const revokedPub = await publicAgent
    .get(`/api/v1/public/sources/${qr2.publicCode}`)
    .expect(200);
  assert.equal(revokedPub.body.active, false);
  assert.equal(revokedPub.body.qrStatus, 'revoked');

  const logs = await AuditLog.find({ entityType: 'QRCodeRecord' });
  assert.equal(logs.length, 4); // generate, regenerate, replace, revoke
});
