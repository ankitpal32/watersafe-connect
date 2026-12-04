import { z } from 'zod';
import {
  LOCATION_VISIBILITY,
  OPERATIONAL_STATUSES,
  SOURCE_TYPES,
} from '../models/WaterSource.js';
import { FOLLOWUP_STATUSES } from '../models/FollowUp.js';

const coordinateSchema = z
  .object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  })
  .refine((c) => !(c.latitude === 0 && c.longitude === 0), {
    message: 'Coordinates cannot be (0, 0).',
  });

export const loginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(1).max(200),
});

export const createSourceSchema = z.object({
  sourceId: z.string().trim().min(3).max(80),
  sourceName: z.string().trim().min(2).max(200),
  sourceType: z.enum(SOURCE_TYPES),
  description: z.string().trim().max(1000).optional().default(''),
  agency: z.string().trim().max(150).optional().default(''),
  administrativeArea: z.string().trim().max(120).optional().default('West Bengal'),
  district: z.string().trim().min(2).max(100),
  districtCode: z.string().trim().max(20).optional().default(''),
  block: z.string().trim().max(120).optional().default(''),
  gramPanchayat: z.string().trim().max(120).optional().default(''),
  village: z.string().trim().max(120).optional().default(''),
  locality: z.string().trim().max(150).optional().default(''),
  coordinates: coordinateSchema.nullable().optional(),
  locationVisibility: z.enum(LOCATION_VISIBILITY).optional().default('approximate'),
  operationalStatus: z.enum(OPERATIONAL_STATUSES).optional().default('unknown'),
  sourceReference: z.string().trim().max(300).optional().default(''),
});

export const updateSourceSchema = createSourceSchema.partial().omit({ sourceId: true });

export const verifyDecisionSchema = z.object({
  decision: z.enum(['verified', 'rejected']),
  notes: z.string().trim().max(500).optional().default(''),
});

export const createLaboratorySchema = z.object({
  laboratoryId: z.string().trim().min(3).max(80),
  name: z.string().trim().min(2).max(250),
  operator: z.string().trim().max(200).optional().default(''),
  address: z.string().trim().max(400).optional().default(''),
  district: z.string().trim().min(2).max(100),
  block: z.string().trim().max(120).optional().default(''),
  coordinates: coordinateSchema.nullable().optional(),
  contactInformation: z
    .object({
      phone: z.string().trim().max(40).optional().default(''),
      email: z.string().trim().max(150).optional().default(''),
      website: z.string().trim().max(200).optional().default(''),
    })
    .optional()
    .default({}),
  laboratoryType: z.enum([
    'phed_state',
    'phed_district',
    'phed_subdivision',
    'nabl_accredited',
    'research_institute',
    'other',
  ]),
  accreditationBody: z.string().trim().max(120).optional().default(''),
  accreditationNumber: z.string().trim().max(120).optional().default(''),
  accreditedParameters: z.array(z.string().trim().max(100)).optional().default([]),
  originalReference: z.string().trim().max(300).optional().default(''),
  verificationStatus: z.enum(['pending', 'verified', 'rejected']).optional(),
});

export const updateLaboratorySchema = createLaboratorySchema.partial().omit({
  laboratoryId: true,
});

const testMeasurementInputSchema = z.object({
  parameter: z.string().trim().min(1).max(120),
  originalValue: z.string().trim().min(1).max(60),
  numericValue: z.number().finite().nullable().optional().default(null),
  originalUnit: z.string().trim().min(1).max(40),
  normalisedUnit: z.string().trim().max(40).optional().default(''),
  qualifier: z.string().trim().max(30).optional().default(''),
  referenceStandard: z.string().trim().max(80).optional().default('BIS IS 10500:2012'),
  acceptableLimit: z.string().trim().max(60).optional().default(''),
  permissibleLimit: z.string().trim().max(60).optional().default(''),
  interpretationStatus: z
    .enum([
      'within_acceptable',
      'above_acceptable_within_permissible',
      'exceeds_permissible',
      'below_detection_or_qualified',
      'not_compared',
    ])
    .optional()
    .default('not_compared'),
});

export const createTestRecordSchema = z.object({
  testId: z.string().trim().min(3).max(80),
  sourceId: z.string().trim().min(3).max(80),
  sampleId: z.string().trim().max(80).optional().default(''),
  collectionDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  laboratoryId: z.string().trim().min(2).max(80),
  samplingMethod: z.string().trim().max(120).optional().default(''),
  analysisMethod: z.string().trim().max(120).optional().default(''),
  sampleType: z.string().trim().max(60).optional().default('grab_sample'),
  measurements: z.array(testMeasurementInputSchema).min(1),
  originalReportId: z.string().trim().max(100).optional().default(''),
  originalSource: z.string().trim().min(2).max(200),
});

export const createSourceRequestSchema = z.object({
  proposedSourceType: z.enum(SOURCE_TYPES),
  administrativeLocation: z.object({
    district: z.string().trim().min(2).max(100),
    block: z.string().trim().max(120).optional().default(''),
    gramPanchayat: z.string().trim().max(120).optional().default(''),
    village: z.string().trim().max(120).optional().default(''),
    locality: z.string().trim().max(150).optional().default(''),
  }),
  proposedCoordinates: z
    .object({
      latitude: z.number().min(-90).max(90).nullable().optional().default(null),
      longitude: z.number().min(-180).max(180).nullable().optional().default(null),
    })
    .optional()
    .default({ latitude: null, longitude: null }),
  description: z.string().trim().min(5).max(1000),
  supportingDocumentReference: z.string().trim().max(300).optional().default(''),
});

export const moderateSourceRequestSchema = z.object({
  moderationStatus: z.enum(['approved', 'rejected']),
  reviewerNotes: z.string().trim().max(500).optional().default(''),
});

export const createFollowUpSchema = z.object({
  followUpId: z.string().trim().min(3).max(80),
  sourceId: z.string().trim().min(3).max(80),
  relatedTestRecord: z.string().trim().max(80).optional().default(''),
  issueCategory: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(1000),
  responsibleAgency: z.string().trim().max(150).optional().default(''),
  officialReference: z.string().trim().max(150).optional().default(''),
  actionStatus: z.enum(FOLLOWUP_STATUSES).optional().default('submitted'),
  evidenceReference: z.string().trim().max(300).optional().default(''),
});
