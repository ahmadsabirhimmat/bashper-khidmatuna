const mongoose = require('mongoose');

const emailOtpSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, index: true },
    codeHash: { type: String, required: true },
    purpose: {
      type: String,
      enum: ['login', 'register', 'reset'],
      required: true,
    },
    payload: { type: mongoose.Schema.Types.Mixed },
    role: { type: String, enum: ['admin', 'provider', 'beneficiary'], default: undefined },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

emailOtpSchema.index({ email: 1, purpose: 1, role: 1 });
emailOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('EmailOtp', emailOtpSchema);


// This file is the blueprint for one email verification code in Mongo. Collection name: emailotps.

// It does not store the 6 digits you type. It stores a hash of those digits, plus who the code is for and when it dies.

// What one document looks like
// Field	Meaning
// email
// Whose inbox got the code
// codeHash
// SHA-256 of the 6-digit code (not the code itself)
// purpose
// Why: login, register, or reset (forgot password)
// role
// beneficiary / provider / admin — same email can have different codes per app
// payload
// Extra notes, often { userId, role } so verifyOtp knows which user
// attempts
// How many wrong guesses (max 5, checked in the controller)
// expiresAt
// Valid until this time (controller sets 10 minutes)
// createdAt / updatedAt
// Automatic timestamps
// How the two index lines work

// EmailOtp.js
// Ln 20–21
// emailOtpSchema.index({ email: 1, purpose: 1, role: 1 });
// emailOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
// First index: find a code quickly by email + purpose + role.
// Second: Mongo TTL. When expiresAt is in the past, Mongo can delete that row by itself. expireAfterSeconds: 0 means “delete as soon as that date is reached.”
// How it is used (the real logic is in authController.js)
// 1. Create a code — issueOtp

// Make a 6-digit code in memory.
// Delete old codes for that email + purpose + role.
// Save a new EmailOtp with codeHash: hashOtp(code) and expiresAt = now + 10 minutes.
// Email the plain code (emailService). Mongo never gets the digits.
// 2. Check a code — verifyOtp

// Load the latest matching EmailOtp.
// If missing / expired / attempts >= 5 → fail.
// Hash what the user typed; compare to codeHash.
// Wrong → attempts + 1. Right → activate the user / issue JWT (or a 10-minute reset token), then delete those OTPs.