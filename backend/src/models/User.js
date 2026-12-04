import mongoose from 'mongoose';

export const USER_ROLES = [
  'ADMIN',
  'VERIFIER',
  'LAB_OPERATOR',
  'CONTRIBUTOR',
  'PUBLIC',
];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'CONTRIBUTOR',
      required: true,
    },
    laboratoryId: { type: String, trim: true, default: null },
    organization: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
