import argon2 from 'argon2';
import { User } from '../models/User.js';
import { ensureCsrfToken } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { loginSchema } from '../validators/schemas.js';

export const getCsrf = asyncHandler(async (req, res) => {
  const csrfToken = ensureCsrfToken(req);
  res.json({ csrfToken });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+passwordHash'
  );
  if (!user || !user.isActive) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const valid = await argon2.verify(user.passwordHash, password);
  if (!valid) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  // Regenerate session to prevent session fixation
  await new Promise((resolve, reject) => {
    req.session.regenerate((err) => (err ? reject(err) : resolve()));
  });

  req.session.user = {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    laboratoryId: user.laboratoryId || null,
  };
  const csrfToken = ensureCsrfToken(req);

  user.lastLoginAt = new Date();
  await user.save();

  res.json({
    user: req.session.user,
    csrfToken,
  });
});

export const logout = asyncHandler(async (req, res) => {
  await new Promise((resolve, reject) => {
    req.session.destroy((err) => (err ? reject(err) : resolve()));
  });
  res.clearCookie('watersafe.sid');
  res.json({ message: 'Logged out successfully.' });
});

export const getMe = asyncHandler(async (req, res) => {
  if (!req.session?.user?.id) {
    return res.json({ user: null });
  }
  return res.json({ user: req.session.user });
});
