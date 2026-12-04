import crypto from 'node:crypto';
import { z } from 'zod';
import { CommunityReport } from '../models/CommunityReport.js';
import { ExternalReferral } from '../models/ExternalReferral.js';
import { GroundwaterObservation } from '../models/GroundwaterObservation.js';
import { GroundwaterStation } from '../models/GroundwaterStation.js';
import { PilotEvidence } from '../models/PilotEvidence.js';
import { PilotFeedback } from '../models/PilotFeedback.js';
import { PilotParticipant } from '../models/PilotParticipant.js';
import { PilotResponse } from '../models/PilotResponse.js';
import { PilotSession } from '../models/PilotSession.js';
import { PilotStudy } from '../models/PilotStudy.js';
import { PilotTask } from '../models/PilotTask.js';
import { Report } from '../models/Report.js';
import { TestRecord } from '../models/TestRecord.js';
import { WaterSource } from '../models/WaterSource.js';
import { recordAuditLog } from '../services/auditService.js';
import { AppError, asyncHandler } from '../utils/errors.js';

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(1));
}

export const getPilotDashboard = asyncHandler(async (_req, res) => {
  const [
    studies,
    consentedParticipants,
    sessions,
    tasks,
    responses,
    feedbacks,
    evidenceItems,
    verifiedSources,
    sourcesWithCoords,
    verifiedTests,
    pendingTests,
    approvedReports,
    pendingReports,
    cgwbStations,
    cgwbObservations,
    communitySubmitted,
    communityModerated,
    referralsDocumented,
    acknowledgementsWithEvidence,
    closedWithDocs,
    closedWithoutConfirm,
  ] = await Promise.all([
    PilotStudy.find().sort({ createdAt: -1 }),
    PilotParticipant.countDocuments({ consentStatus: 'consented' }),
    PilotSession.find(),
    PilotTask.find().sort({ taskNumber: 1 }),
    PilotResponse.find(),
    PilotFeedback.find(),
    PilotEvidence.find().sort({ evidenceDate: -1 }),
    WaterSource.countDocuments({ identityVerificationStatus: 'verified' }),
    WaterSource.countDocuments({
      identityVerificationStatus: 'verified',
      'location.coordinates.0': { $exists: true },
    }),
    TestRecord.countDocuments({ verificationStatus: 'verified' }),
    TestRecord.countDocuments({ verificationStatus: 'pending' }),
    Report.countDocuments({
      verificationStatus: { $in: ['verified', 'verified_document'] },
    }),
    Report.countDocuments({
      verificationStatus: { $in: ['pending', 'pending_document_review'] },
    }),
    GroundwaterStation.countDocuments(),
    GroundwaterObservation.countDocuments(),
    CommunityReport.countDocuments(),
    CommunityReport.countDocuments({ moderationStatus: { $ne: 'submitted' } }),
    ExternalReferral.countDocuments({ currentStatus: { $ne: 'draft' } }),
    ExternalReferral.countDocuments({
      currentStatus: 'acknowledged',
      acknowledgementReference: { $ne: '' },
    }),
    CommunityReport.countDocuments({ closureStatus: 'CLOSED_WITH_DOCUMENTED_RESPONSE' }),
    CommunityReport.countDocuments({
      closureStatus: 'CLOSED_WITHOUT_EXTERNAL_CONFIRMATION',
    }),
  ]);

  const activeStudy = studies[0] || null;
  const completedSessions = sessions.filter((s) => s.sessionStatus === 'completed');

  // Section B: Task Performance
  const taskPerformance = tasks.map((t) => {
    const taskResponses = responses.filter((r) => r.taskId === t.taskId);
    const n = taskResponses.length;
    const unassisted = taskResponses.filter(
      (r) => r.completionStatus === 'completed_unassisted'
    ).length;
    const completedAny = taskResponses.filter(
      (r) => r.completionStatus !== 'not_completed'
    ).length;
    const durations = taskResponses
      .map((r) => r.timeSeconds)
      .filter((v) => typeof v === 'number');
    const errors = taskResponses.map((r) => r.errorCount || 0);
    const compScores = taskResponses
      .map((r) => r.comprehensionScore)
      .filter((v) => typeof v === 'number');

    return {
      taskId: t.taskId,
      taskNumber: t.taskNumber,
      taskCategory: t.taskCategory,
      sampleSize: n,
      completionRatePct: n ? Number(((completedAny / n) * 100).toFixed(1)) : null,
      unassistedRatePct: n ? Number(((unassisted / n) * 100).toFixed(1)) : null,
      medianTimeSeconds: median(durations),
      avgErrors: n
        ? Number((errors.reduce((a, b) => a + b, 0) / n).toFixed(2))
        : null,
      avgComprehensionPct: compScores.length
        ? Number(
            (compScores.reduce((a, b) => a + b, 0) / compScores.length).toFixed(1)
          )
        : null,
    };
  });

  // Section C: Language Usability
  const languageUsability = ['en', 'bn'].map((lang) => {
    const langSessions = sessions.filter((s) => s.language === lang);
    const langSessionIds = new Set(langSessions.map((s) => s.sessionId));
    const langFeedback = feedbacks.filter((f) => langSessionIds.has(f.sessionId));
    const langResponses = responses.filter((r) => langSessionIds.has(r.sessionId));
    const completedLang = langResponses.filter(
      (r) => r.completionStatus !== 'not_completed'
    ).length;

    return {
      language: lang,
      sessionCount: langSessions.length,
      taskResponsesCount: langResponses.length,
      taskCompletionPct: langResponses.length
        ? Number(((completedLang / langResponses.length) * 100).toFixed(1))
        : null,
      avgLanguageClarityRating: langFeedback.length
        ? Number(
            (
              langFeedback.reduce((a, b) => a + b.languageClarityRating, 0) /
              langFeedback.length
            ).toFixed(2)
          )
        : null,
      sufficientObservations: langSessions.length >= 5,
    };
  });

  res.json({
    data: {
      overview: {
        studyStatus: activeStudy?.studyStatus || 'not_started',
        plannedParticipants: activeStudy?.participantTarget ?? 12,
        consentedParticipants,
        completedSessions: completedSessions.length,
        verifiedSources,
        approvedTests: verifiedTests,
        completedTasks: responses.length,
      },
      taskPerformance,
      languageUsability,
      dataReliability: {
        verifiedSources,
        sourcesWithValidCoordinates: sourcesWithCoords,
        verifiedTests,
        pendingTests,
        approvedReports,
        pendingReports,
        cgwbStationsSeparate: cgwbStations,
        cgwbObservationsSeparate: cgwbObservations,
      },
      followUpTransparency: {
        communitySubmitted,
        communityModerated,
        referralsDocumented,
        acknowledgementsWithEvidence,
        closedWithDocs,
        closedWithoutConfirm,
      },
      evidenceItems,
    },
  });
});

export const createPilotStudy = asyncHandler(async (req, res) => {
  const payload = z
    .object({
      studyId: z.string().trim().min(3).max(80),
      title: z.string().trim().min(3).max(200),
      geographicalScope: z.string().trim().min(2).max(200),
      researchQuestion: z.string().trim().min(5).max(500),
      participantTarget: z.number().int().min(1).max(200).optional().default(12),
      sourceRecordTarget: z.number().int().min(0).max(500).optional().default(15),
    })
    .parse(req.body);

  const created = await PilotStudy.create(payload);
  await recordAuditLog({
    actorId: req.session.user.id,
    action: 'create_pilot_study',
    entityType: 'PilotStudy',
    entityId: created.studyId,
    changeSummary: `Created pilot study ${created.studyId}`,
    requestId: req.requestId,
  });
  res.status(201).json({ data: created });
});

export const registerPilotParticipant = asyncHandler(async (req, res) => {
  const payload = z
    .object({
      studyId: z.string().trim().min(3).max(80),
      participantCode: z.string().trim().regex(/^PILOT-P\d{3,}$/),
      isAdultConfirmed: z.literal(true, {
        errorMap: () => ({ message: 'Only adult participants are permitted.' }),
      }),
      consentStatus: z.enum(['pending', 'consented', 'withdrawn']).default('consented'),
      languagePreference: z.enum(['en', 'bn']).default('en'),
      anonymousDemographicCategory: z.string().trim().max(100).optional().default(''),
    })
    .strict()
    .parse(req.body);

  const created = await PilotParticipant.create({
    ...payload,
    eligibilityStatus: 'eligible_adult',
    participationDate: new Date(),
  });
  res.status(201).json({ data: created });
});

export const createPilotSession = asyncHandler(async (req, res) => {
  const payload = z
    .object({
      studyId: z.string().trim().min(3).max(80),
      participantCode: z.string().trim().min(3).max(40),
      testingMode: z
        .enum(['in_person_supervised', 'remote_supervised', 'classroom_demo'])
        .default('in_person_supervised'),
      language: z.enum(['en', 'bn']),
      observerCode: z.string().trim().max(40).optional().default(''),
    })
    .parse(req.body);

  const participant = await PilotParticipant.findOne({
    participantCode: payload.participantCode,
    consentStatus: 'consented',
  });
  if (!participant) {
    throw new AppError(
      400,
      'A consented adult participantCode is required before starting a session.',
      'PARTICIPANT_NOT_CONSENTED'
    );
  }

  const sessionId = `PSESS-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const created = await PilotSession.create({
    sessionId,
    ...payload,
    sessionStatus: 'in_progress',
  });
  res.status(201).json({ data: created });
});

export const recordPilotTaskResponse = asyncHandler(async (req, res) => {
  const payload = z
    .object({
      sessionId: z.string().trim().min(3),
      taskId: z.string().trim().min(2),
      completionStatus: z.enum([
        'completed_unassisted',
        'completed_with_assistance',
        'not_completed',
      ]),
      timeSeconds: z.number().min(0).nullable().optional().default(null),
      errorCount: z.number().int().min(0).optional().default(0),
      assistanceLevel: z.enum(['none', 'minor_hint', 'guided']).optional().default('none'),
      comprehensionScore: z.number().min(0).max(100).nullable().optional().default(null),
      observerNotes: z.string().trim().max(500).optional().default(''),
    })
    .parse(req.body);

  const responseId = `PRESP-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const created = await PilotResponse.create({ responseId, ...payload });
  res.status(201).json({ data: created });
});

export const recordPilotFeedback = asyncHandler(async (req, res) => {
  const payload = z
    .object({
      sessionId: z.string().trim().min(3),
      overallUsabilityRating: z.number().int().min(1).max(5),
      informationClarityRating: z.number().int().min(1).max(5),
      languageClarityRating: z.number().int().min(1).max(5),
      navigationFeedback: z.string().trim().max(1000).optional().default(''),
      improvementSuggestions: z.string().trim().max(1000).optional().default(''),
    })
    .parse(req.body);

  const created = await PilotFeedback.create(payload);
  await PilotSession.updateOne(
    { sessionId: payload.sessionId },
    { $set: { sessionStatus: 'completed' } }
  );
  res.status(201).json({ data: created });
});

export const addPilotEvidence = asyncHandler(async (req, res) => {
  const payload = z
    .object({
      studyId: z.string().trim().min(3),
      evidenceType: z.enum([
        'application_screenshot',
        'published_government_dataset',
        'laboratory_report_reference',
        'usability_test_record',
        'approved_location_reference',
        'demonstration_recording',
        'development_test_report',
      ]),
      description: z.string().trim().min(5).max(500),
      documentReference: z.string().trim().max(300).optional().default(''),
    })
    .parse(req.body);

  const evidenceId = `PEVD-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const created = await PilotEvidence.create({
    evidenceId,
    ...payload,
    createdBy: req.session.user.id,
  });
  res.status(201).json({ data: created });
});
