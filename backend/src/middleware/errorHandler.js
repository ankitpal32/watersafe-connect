import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/environment.js';
import { AppError } from '../utils/errors.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} not found`,
      requestId: req.requestId,
    },
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
        requestId: req.requestId,
      },
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request data.',
        details: err.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
        requestId: req.requestId,
      },
    });
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Uploaded file exceeds maximum size of ${env.maxUploadSize} bytes.`
        : err.message;
    return res.status(400).json({
      error: {
        code: 'UPLOAD_ERROR',
        message,
        requestId: req.requestId,
      },
    });
  }

  if (err?.name === 'ValidationError') {
    return res.status(400).json({
      error: {
        code: 'MONGOOSE_VALIDATION_ERROR',
        message: err.message,
        requestId: req.requestId,
      },
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      error: {
        code: 'DUPLICATE_KEY',
        message: 'A record with this unique identifier already exists.',
        requestId: req.requestId,
      },
    });
  }

  if (err?.message?.includes('not allowed by CORS')) {
    return res.status(403).json({
      error: {
        code: 'CORS_FORBIDDEN',
        message: err.message,
        requestId: req.requestId,
      },
    });
  }

  if (!env.isTest) {
    console.error(`[error] ${req.requestId}:`, err);
  }

  return res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: env.isProduction
        ? 'An unexpected server error occurred.'
        : err.message || 'Internal Server Error',
      requestId: req.requestId,
    },
  });
}
