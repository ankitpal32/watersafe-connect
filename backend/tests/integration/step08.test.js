import assert from 'node:assert/strict';
import test, { after, before, beforeEach } from 'node:test';
import argon2 from 'argon2';
import session from 'express-session';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET = 'step08-integration-test-secret-123456';

const { createApp } = await import('../../src/app.js');
const { CaseEvent } = await import('../../src/models/CaseEvent.js');
const { CommunityReport } = await import('../../src/models/CommunityReport.js');
const { ExternalReferral } = await import('../../src/models/ExternalReferral.js');
const { OfficialResource } = await import('../../src/models/OfficialResource.js');
const { TestingRequest } = await import('../../src/models/TestingRequest.js');
const { User } = await import('../../src/models/User.js');
const { OFFICIAL_RESOURCES_SEED } = await import('../../src/seeds/officialResources.js');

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
    CommunityReport.init(),
    TestingRequest.init(),
    CaseEvent.init(),
    ExternalReferral.init(),
    OfficialResource.init(),
  ]);
  app = createApp({ sessionStore: new session.MemoryStore() });
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    CommunityReport.deleteMany({}),
    TestingRequest.deleteMany({}),
    CaseEvent.deleteMany({}),
    ExternalReferral.deleteMany({}),
    OfficialResource.deleteMany({}),
  ]);

  await OfficialResource.insertMany(OFFICIAL_RESOURCES_SEED);

  const adminHash = await argon2.hash('AdminStrongPass123!', { type: argon2.argon2id });
  const verifierHash = await argon2.hash('VerifierPass123!', { type: argon2.argon2id });

  await User.create([
    { name: 'Admin', email: 'admin@test.local', passwordHash: adminHash, role: 'ADMIN' },
    { name: 'Verifier', email: 'verifier@test.local', passwordHash: verifierHash, role: 'VERIFIER' },
  ]);
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

test('Community report submission, field-injection rejection, tracking token security, referral evidence, and closure', async () => {
  const publicAgent = request.agent(app);
  const csrf = await publicAgent.get('/api/v1/auth/csrf').expect(200);

  // Reject admin field injection
  await publicAgent
    .post('/api/v1/public/community-reports')
    .set('X-CSRF-Token', csrf.body.csrfToken)
    .send({
      reportCategory: 'source_not_functioning',
      administrativeArea: { district: 'Nadia' },
      description: 'Handpump handle broken for three days.',
      privacyAcknowledged: true,
      moderationStatus: 'accepted_for_review',
    })
    .expect(400);

  // Valid submission
  const subRes = await publicAgent
    .post('/api/v1/public/community-reports')
    .set('X-CSRF-Token', csrf.body.csrfToken)
    .send({
      reportCategory: 'source_not_functioning',
      administrativeArea: { district: 'Nadia', block: 'Krishnanagar-I' },
      description: 'Public handpump handle broken near school gate.',
      contactEmail: 'private.reporter@example.org',
      privacyAcknowledged: true,
    })
    .expect(201);

  const { caseId, trackingToken } = subRes.body.data;
  assert.ok(caseId.startsWith('WS-CASE-'));

  // Wrong tracking token rejected
  await publicAgent
    .get(`/api/v1/public/community-reports/${caseId}/status`)
    .set('X-Tracking-Token', 'wrong-token')
    .expect(403);

  // Valid tracking token returns public status without leaking contactEmail
  const statusRes = await publicAgent
    .get(`/api/v1/public/community-reports/${caseId}/status`)
    .set('X-Tracking-Token', trackingToken)
    .expect(200);
  assert.equal(statusRes.body.data.caseId, caseId);
  assert.equal(statusRes.body.data.reporterContactReference, undefined);

  // Verifier moderates & creates referral (evidence required for submitted)
  const verifierAgent = request.agent(app);
  const verifierSession = await loginAs(verifierAgent, 'verifier@test.local', 'VerifierPass123!');

  await verifierAgent
    .post(`/api/v1/admin/community-reports/${caseId}/accept`)
    .set('X-CSRF-Token', verifierSession.csrfToken)
    .expect(200);

  await verifierAgent
    .post(`/api/v1/admin/cases/${caseId}/referrals`)
    .set('X-CSRF-Token', verifierSession.csrfToken)
    .send({
      destinationOrganisation: 'WB PHED',
      referralType: 'maintenance_referral',
      currentStatus: 'submitted',
    })
    .expect(400); // Missing evidenceReference

  const refRes = await verifierAgent
    .post(`/api/v1/admin/cases/${caseId}/referrals`)
    .set('X-CSRF-Token', verifierSession.csrfToken)
    .send({
      destinationOrganisation: 'WB PHED',
      referralType: 'maintenance_referral',
      evidenceReference: 'DOC-REF-2026-01',
      currentStatus: 'submitted',
    })
    .expect(201);

  const referralId = refRes.body.data.referralId;

  // Acknowledgement requires acknowledgementReference
  await verifierAgent
    .patch(`/api/v1/admin/referrals/${referralId}`)
    .set('X-CSRF-Token', verifierSession.csrfToken)
    .send({ currentStatus: 'acknowledged' })
    .expect(400);

  await verifierAgent
    .patch(`/api/v1/admin/referrals/${referralId}`)
    .set('X-CSRF-Token', verifierSession.csrfToken)
    .send({
      currentStatus: 'acknowledged',
      acknowledgementReference: 'ACK-PHED-778',
    })
    .expect(200);

  // Admin revokes tracking token -> old token rejected
  const adminAgent = request.agent(app);
  const adminSession = await loginAs(adminAgent, 'admin@test.local', 'AdminStrongPass123!');

  await adminAgent
    .post(`/api/v1/admin/community-reports/${caseId}/revoke-token`)
    .set('X-CSRF-Token', adminSession.csrfToken)
    .expect(200);

  await publicAgent
    .get(`/api/v1/public/community-reports/${caseId}/status`)
    .set('X-Tracking-Token', trackingToken)
    .expect(403);
});

test('Testing request with optional external reference and official resources endpoint', async () => {
  const publicAgent = request.agent(app);
  const csrf = await publicAgent.get('/api/v1/auth/csrf').expect(200);

  const res = await publicAgent
    .post('/api/v1/public/testing-requests')
    .set('X-CSRF-Token', csrf.body.csrfToken)
    .send({
      district: 'Nadia',
      informationRequested: 'Need guidance on testing public tube well for Arsenic.',
      privacyAcknowledged: true,
      externalSystemReference: {
        systemName: 'JJM WQMIS',
        referenceNumber: 'WQMIS-2026-9911',
      },
    })
    .expect(201);

  assert.equal(res.body.data.externalReferenceVerification, 'user_provided_unverified');

  const official = await publicAgent.get('/api/v1/public/official-resources').expect(200);
  assert.ok(official.body.data.some((r) => r.officialUrl.includes('ejalshakti.gov.in/WQMIS')));
});
