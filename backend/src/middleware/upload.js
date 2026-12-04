import path from 'node:path';
import multer from 'multer';
import { env } from '../config/environment.js';
import { AppError } from '../utils/errors.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxUploadSize,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ext !== '.pdf') {
      return cb(
        new AppError(400, 'Only PDF (.pdf) files are permitted.', 'INVALID_FILE_TYPE')
      );
    }
    return cb(null, true);
  },
});

export const uploadPdfMiddleware = upload.single('reportFile');

/**
 * Validate PDF file signature (%PDF-) regardless of browser Content-Type header.
 */
export function assertValidPdfBuffer(file) {
  if (!file || !file.buffer || file.buffer.length < 5) {
    throw new AppError(400, 'A valid PDF file is required.', 'MISSING_PDF_FILE');
  }
  const signature = file.buffer.subarray(0, 5).toString('ascii');
  if (signature !== '%PDF-') {
    throw new AppError(
      400,
      'File signature validation failed: uploaded file is not a valid PDF.',
      'INVALID_PDF_SIGNATURE'
    );
  }
}
