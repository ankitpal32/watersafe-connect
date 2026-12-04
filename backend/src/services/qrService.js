import crypto from 'node:crypto';
import QRCode from 'qrcode';
import { env } from '../config/environment.js';
import { AppError } from '../utils/errors.js';

export function generatePublicCode() {
  // 128-bit cryptographically secure opaque identifier (32 hex characters)
  return crypto.randomBytes(16).toString('hex');
}

export function buildCanonicalQrUrl(
  publicCode,
  baseUrl = env.publicAppUrl,
  isProduction = env.isProduction
) {
  if (!publicCode || !/^[a-f0-9]{32,64}$/i.test(publicCode)) {
    throw new AppError(400, 'Invalid public QR code format.', 'INVALID_PUBLIC_CODE');
  }

  let parsed;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new AppError(
      500,
      'PUBLIC_APP_URL is not a valid URL.',
      'INVALID_PUBLIC_APP_URL'
    );
  }

  if (isProduction && parsed.protocol !== 'https:') {
    throw new AppError(
      500,
      'PUBLIC_APP_URL must use HTTPS in production.',
      'HTTPS_REQUIRED'
    );
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new AppError(
      500,
      'PUBLIC_APP_URL must use http or https protocol.',
      'INVALID_URL_PROTOCOL'
    );
  }

  return `${parsed.origin}/s/${publicCode}`;
}

export function checkSourceQrEligibility(source) {
  if (!source) {
    return { eligible: false, reason: 'Water source record not found.' };
  }
  if (source.identityVerificationStatus !== 'verified') {
    return {
      eligible: false,
      reason: 'Source identity must be verified before generating a public QR code.',
    };
  }
  if (source.locationVisibility === 'hidden') {
    return {
      eligible: false,
      reason: 'Sources with hidden location visibility are not eligible for public QR codes.',
    };
  }
  if (!source.sourceId || !source.sourceName || !source.district || !source.sourceType) {
    return {
      eligible: false,
      reason: 'Required source metadata (ID, name, type, district) is incomplete.',
    };
  }
  return { eligible: true, reason: '' };
}

export async function renderQrSvg(canonicalUrl, { width = 320, margin = 4 } = {}) {
  return QRCode.toString(canonicalUrl, {
    type: 'svg',
    errorCorrectionLevel: 'H',
    margin,
    width,
    color: {
      dark: '#0B1F35',
      light: '#FFFFFF',
    },
  });
}

export async function renderQrPngBuffer(canonicalUrl, { width = 512, margin = 4 } = {}) {
  return QRCode.toBuffer(canonicalUrl, {
    type: 'png',
    errorCorrectionLevel: 'H',
    margin,
    width,
    color: {
      dark: '#0B1F35',
      light: '#FFFFFF',
    },
  });
}
