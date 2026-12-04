import assert from 'node:assert/strict';
import test, { after, before, beforeEach } from 'node:test';
import argon2 from 'argon2';
import session from 'express-session';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET = 'step10-pilot-test-secret-123456';

const { createApp } = await import('../../src/app.js');
const { GroundwaterStation } = await import('../../src/models/GroundwaterStation.js');
const { PilotEvidence } = await import('../../src/models/PilotEvidence.js');
const { PilotFeedback } = await import('../../src/models/PilotFeedback.js');
const { PilotParticipant } = await import('../../src/models/PilotParticipant.js');
const { PilotResponse } = await import('../../src/models/PilotResponse.js');
const { PilotSession } = await import('../../src/models/PilotSession.js');
const { PilotStudy } = await import('../../src/models/PilotStudy.js');
const { PilotTask } = await import('../../src/models/PilotTask.js');
const { User } = await import('../../src/models/User.js');

let mongod;
let app;

async function loginAs(agent, email, password) {
  const csrfRes = await agent.get('/api/v1/auth/csrf').expect(200);
  const loginRes = await agent
    .post('/api/v1/auth/login')
    .set('X-CSRF-Token', csrfRes.body.csrfToken)
    .send({ email, password })
    .expect(200);
  return { csrfToken: loginRes.body.csrfToken };
}

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Promise.all([
    User.init(),
    PilotStudy.init(),
    PilotParticipant.init(),
    PilotSession.init(),
    PilotTask.init(),
    PilotResponse.init(),
    PilotFeedback.init(),
    PilotEvidence.init(),
    GroundwaterStation.init(),
  ]);
  app = createApp({ sessionStore: new session.MemoryStore() });
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    PilotStudy.deleteMany({}),
    PilotParticipant.deleteMany({}),
    PilotSession.deleteMany({}),
    PilotTask.deleteMany({}),
    PilotResponse.deleteMany({}),
    PilotFeedback.deleteMany({}),
    PilotEvidence.deleteMany({}),
    GroundwaterStation.deleteMany({}),
  ]);

  const adminHash = await argon2.hash('AdminStrongPass123!', { type: argon2.argon2id });
  await User.create({
    name: 'Admin',
    email: 'admin@test.local',
    passwordHash: adminHash,
    role: 'ADMIN',
  });

  await PilotTask.create({
    taskId: 'TASK-01',
    studyId: 'STUDY-NADIA-2026',
    taskNumber: 1,
    taskDescription: 'Find a documented water source',
    successCriteria: 'Locate source record',
    taskCategory: 'source_discovery',
  });

  await GroundwaterStation.create({
    stationId: 'CGWB-TEST-99',
    stationName: 'Test Station',
    agency: 'CGWB',
    district: 'Nadia',
    location: { type: 'Point', coordinates: [88.5, 23.4] },
    dataSource: 'CGWB',
  });
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

test('Pilot study, adult-only participant validation, session, response, feedback, and dashboard aggregation', async () => {
  const adminAgent = request.agent(app);
  const { csrfToken } = await loginAs(adminAgent, 'admin@test.local', 'AdminStrongPass123!');

  await adminAgent
    .post('/api/v1/admin/pilot/studies')
    .set('X-CSRF-Token', csrfToken)
    .send({
      studyId: 'STUDY-NADIA-2026',
      title: 'Nadia Controlled Usability Pilot',
      geographicalScope: 'Nadia, West Bengal',
      researchQuestion: 'Can WaterSafe Connect improve information accessibility?',
      participantTarget: 12,
    })
    .expect(201);

  // Reject non-adult or non-PILOT-P code
  await adminAgent
    .post('/api/v1/admin/pilot/participants')
    .set('X-CSRF-Token', csrfToken)
    .send({
      studyId: 'STUDY-NADIA-2026',
      participantCode: 'PILOT-P001',
      isAdultConfirmed: false,
      consentStatus: 'consented',
      languagePreference: 'bn',
    })
    .expect(400);

  await adminAgent
    .post('/api/v1/admin/pilot/participants')
    .set('X-CSRF-Token', csrfToken)
    .send({
      studyId: 'STUDY-NADIA-2026',
      participantCode: 'PILOT-P001',
      isAdultConfirmed: true,
      consentStatus: 'consented',
      languagePreference: 'bn',
    })
    .expect(201);

  const sessRes = await adminAgent
    .post('/api/v1/admin/pilot/sessions')
    .set('X-CSRF-Token', csrfToken)
    .send({
      studyId: 'STUDY-NADIA-2026',
      participantCode: 'PILOT-P001',
      language: 'bn',
    })
    .expect(201);

  const sessionId = sessRes.body.data.sessionId;

  await adminAgent
    .post('/api/v1/admin/pilot/responses')
    .set('X-CSRF-Token', csrfToken)
    .send({
      sessionId,
      taskId: 'TASK-01',
      completionStatus: 'completed_unassisted',
      timeSeconds: 42,
      errorCount: 0,
      comprehensionScore: 100,
    })
    .expect(201);

  await adminAgent
    .post('/api/v1/admin/pilot/feedback')
    .set('X-CSRF-Token', csrfToken)
    .send({
      sessionId,
      overallUsabilityRating: 5,
      informationClarityRating: 4,
      languageClarityRating: 5,
    })
    .expect(201);

  const dash = await adminAgent.get('/api/v1/admin/pilot/dashboard').expect(200);
  assert.equal(dash.body.data.overview.consentedParticipants, 1);
  assert.equal(dash.body.data.overview.completedSessions, 1);
  assert.equal(dash.body.data.taskPerformance[0].unassistedRatePct, 100);
  assert.equal(dash.body.data.dataReliability.cgwbStationsSeparate, 1);
  assert.equal(dash.body.data.dataReliability.verifiedSources, 0);
});
