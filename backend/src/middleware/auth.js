import crypto from 'node:crypto';
import { AppError } from '../utils/errors.js';

export function ensureCsrfToken(req) {
  if (!req.session) {
    throw new AppError(500, 'Session middleware is not initialized.', 'SESSION_ERROR');
  }
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  return req.session.csrfToken;
}

export function requireCsrf(req, _res, next) {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return next();
  }
  const sessionToken = req.session?.csrfToken;
  const headerToken = req.get('X-CSRF-Token');
  if (!sessionToken || !headerToken) {
    return next(
      new AppError(403, 'Missing or invalid CSRF token.', 'CSRF_INVALID')
    );
  }
  const a = Buffer.from(sessionToken, 'utf8');
  const b = Buffer.from(headerToken, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return next(
      new AppError(403, 'Missing or invalid CSRF token.', 'CSRF_INVALID')
    );
  }
  return next();
}

export function requireAuth(req, _res, next) {
  if (!req.session?.user?.id) {
    return next(
      new AppError(401, 'Authentication is required.', 'UNAUTHORIZED')
    );
  }
  return next();
}

export function requireRoles(...allowedRoles) {
  return (req, _res, next) => {
    const role = req.session?.user?.role;
    if (!req.session?.user?.id || !role) {
      return next(
        new AppError(401, 'Authentication is required.', 'UNAUTHORIZED')
      );
    }
    if (!allowedRoles.includes(role)) {
      return next(
        new AppError(
          403,
          'You do not have permission to perform this action.',
          'FORBIDDEN'
        )
      );
    }
    return next();
  };
}
