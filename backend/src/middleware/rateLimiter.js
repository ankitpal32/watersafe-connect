import rateLimit from 'express-rate-limit';
import { env } from '../config/environment.js';

export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isTest ? 1000 : 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please try again later.',
    },
  },
});

export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'LOGIN_RATE_LIMITED',
      message: 'Too many failed login attempts. Please wait 15 minutes.',
    },
  },
});

export const publicSubmissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isTest ? 200 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'SUBMISSION_RATE_LIMITED',
      message: 'Too many submissions from this IP. Please try again later.',
    },
  },
});
