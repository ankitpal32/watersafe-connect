import assert from 'node:assert/strict';
import test, { after, before, beforeEach } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { GroundwaterObservation } from '../../src/models/GroundwaterObservation.js';
import { GroundwaterStation } from '../../src/models/GroundwaterStation.js';
import { TestRecord } from '../../src/models/TestRecord.js';
import { WaterSource } from '../../src/models/WaterSource.js';

let mongod;

before(async () => {
  process.env.NODE_ENV = 'test';
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Promise.all([
    WaterSource.init(),
    GroundwaterStation.init(),
    GroundwaterObservation.init(),
    TestRecord.init(),
  ]);
});

beforeEach(async () => {
  await Promise.all([
    WaterSource.deleteMany({}),
    GroundwaterStation.deleteMany({}),
    GroundwaterObservation.deleteMany({}),
    TestRecord.deleteMany({}),
  ]);
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

test('WaterSource validates required fields, coordinates, and unique sourceId', async () => {
  const valid = await WaterSource.create({
    sourceId: 'WSC-TEST-001',
    sourceName: 'Test Community Tube Well',
    sourceType: 'public_tube_well',
    district: 'Nadia',
    location: { type: 'Point', coordinates: [88.55, 23.47] },
  });
  assert.equal(valid.sourceId, 'WSC-TEST-001');

  await assert.rejects(() =>
    WaterSource.create({
      sourceId: 'WSC-TEST-001',
      sourceName: 'Duplicate',
      sourceType: 'public_tube_well',
      district: 'Nadia',
    })
  );

  await assert.rejects(() =>
    WaterSource.create({
      sourceId: 'WSC-TEST-002',
      sourceName: 'Invalid Coords',
      sourceType: 'public_tube_well',
      district: 'Nadia',
      location: { type: 'Point', coordinates: [0, 0] },
    })
  );
});

test('GroundwaterStation enforces unique stationId and GroundwaterObservation prevents duplicate row hashes', async () => {
  await GroundwaterStation.create({
    stationId: 'CGWB-TEST-1',
    stationName: 'Krishnanagar Obs',
    agency: 'CGWB',
    district: 'Nadia',
    location: { type: 'Point', coordinates: [88.5, 23.4] },
    dataSource: 'Test Fixture',
  });

  await assert.rejects(() =>
    GroundwaterStation.create({
      stationId: 'CGWB-TEST-1',
      stationName: 'Duplicate Station',
      agency: 'CGWB',
      district: 'Nadia',
      location: { type: 'Point', coordinates: [88.5, 23.4] },
      dataSource: 'Test Fixture',
    })
  );

  await GroundwaterObservation.create({
    recordId: 'REC-1',
    stationId: 'CGWB-TEST-1',
    observationDate: new Date('2020-05-20'),
    originalDate: '20-05-2020',
    sourceDataset: 'CGWB_WB_TEST',
    sourceRowHash: 'abc123hash',
    importBatchId: 'BATCH-1',
    measurements: [
      {
        parameter: 'Arsenic (mg/L)',
        originalValue: 'BDL',
        originalUnit: 'mg/L',
        numericValue: null,
        qualifier: 'BDL',
        parseStatus: 'qualifier_only',
      },
    ],
  });

  await assert.rejects(() =>
    GroundwaterObservation.create({
      recordId: 'REC-1-DUP',
      stationId: 'CGWB-TEST-1',
      sourceDataset: 'CGWB_WB_TEST',
      sourceRowHash: 'abc123hash',
      importBatchId: 'BATCH-2',
    })
  );
});

test('TestRecord preserves original unit and detection-limit qualifier', async () => {
  const tr = await TestRecord.create({
    testId: 'TST-TEST-01',
    sourceId: 'WSC-TEST-001',
    collectionDate: new Date('2025-02-01'),
    laboratoryId: 'LAB-TEST-01',
    originalSource: 'Test Fixture Lab',
    measurements: [
      {
        parameter: 'Arsenic',
        originalValue: '<0.005',
        numericValue: null,
        originalUnit: 'mg/L',
        qualifier: '<0.005',
        interpretationStatus: 'below_detection_or_qualified',
      },
    ],
  });
  assert.equal(tr.measurements[0].originalValue, '<0.005');
  assert.equal(tr.measurements[0].numericValue, null);
  assert.equal(tr.measurements[0].originalUnit, 'mg/L');
});
