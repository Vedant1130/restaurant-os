import mongoose from "mongoose";

const TOKEN_HASH_REGEX = /^[a-f0-9]{64}$/;

const refreshTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    tokenHash: {
      type: String,
      required: true,
      immutable: true,
      lowercase: true,
      match: [
        TOKEN_HASH_REGEX,
        "Token hash must be a 64-character SHA-256 hexadecimal string",
      ],
    },

    familyId: {
      type: String,
      required: true,
      immutable: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    revokedAt: {
      type: Date,
      default: null,
    },

    replacedByTokenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RefreshToken",
      default: null,
    },

    deviceName: {
      type: String,
      trim: true,
      default: null,
      maxlength: 100,
    },

    userAgent: {
      type: String,
      trim: true,
      default: null,
      maxlength: 500,
    },

    ipAddress: {
      type: String,
      trim: true,
      default: null,
      maxlength: 45,
    },

    lastUsedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Each refresh token hash must be globally unique.
refreshTokenSchema.index(
  { tokenHash: 1 },
  {
    unique: true,
    name: "unique_refresh_token_hash",
  },
);

// Efficient lookup of a user's sessions.
refreshTokenSchema.index(
  { userId: 1, revokedAt: 1 },
  {
    name: "user_refresh_token_sessions",
  },
);

// Identify all tokens belonging to one rotation family.
refreshTokenSchema.index(
  { familyId: 1 },
  {
    name: "refresh_token_family",
  },
);

// MongoDB automatically removes expired token records.
// Authentication must independently enforce expiresAt.
refreshTokenSchema.index(
  { expiresAt: 1 },
  {
    expireAfterSeconds: 0,
    name: "refresh_token_expiration_ttl",
  },
);

const RefreshToken = mongoose.model("RefreshToken", refreshTokenSchema);

export default RefreshToken;
