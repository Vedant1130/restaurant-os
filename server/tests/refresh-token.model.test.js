import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import RefreshToken from "../src/modules/auth/refresh-token.model.js";

describe("Refresh Token Model", () => {
  const validData = () => ({
    userId: new mongoose.Types.ObjectId(),
    tokenHash: "a".repeat(64),
    familyId: "family-test-001",
    expiresAt: new Date("2027-12-31T23:59:59.000Z"),
  });

  it("should create a valid refresh token", () => {
    const token = new RefreshToken(validData());
    assert.equal(token.validateSync(), undefined);
  });

  it("should require userId", () => {
    const data = validData();
    delete data.userId;

    const token = new RefreshToken(data);
    assert.ok(token.validateSync().errors.userId);
  });

  it("should require tokenHash", () => {
    const data = validData();
    delete data.tokenHash;

    const token = new RefreshToken(data);
    assert.ok(token.validateSync().errors.tokenHash);
  });

  it("should require familyId", () => {
    const data = validData();
    delete data.familyId;

    const token = new RefreshToken(data);
    assert.ok(token.validateSync().errors.familyId);
  });

  it("should require expiresAt", () => {
    const data = validData();
    delete data.expiresAt;

    const token = new RefreshToken(data);
    assert.ok(token.validateSync().errors.expiresAt);
  });

  it("should accept a valid 64-character SHA-256 hash", () => {
    const token = new RefreshToken(validData());
    assert.equal(token.validateSync(), undefined);
  });

  it("should normalize tokenHash to lowercase", () => {
    const token = new RefreshToken({
      ...validData(),
      tokenHash: "A".repeat(64),
    });

    assert.equal(token.tokenHash, "a".repeat(64));
  });

  it("should reject tokenHash shorter than 64 characters", () => {
    const token = new RefreshToken({
      ...validData(),
      tokenHash: "a".repeat(63),
    });

    assert.ok(token.validateSync().errors.tokenHash);
  });

  it("should reject tokenHash longer than 64 characters", () => {
    const token = new RefreshToken({
      ...validData(),
      tokenHash: "a".repeat(65),
    });

    assert.ok(token.validateSync().errors.tokenHash);
  });

  it("should reject non-hexadecimal tokenHash", () => {
    const token = new RefreshToken({
      ...validData(),
      tokenHash: "g".repeat(64),
    });

    assert.ok(token.validateSync().errors.tokenHash);
  });

  it("should trim familyId", () => {
    const token = new RefreshToken({
      ...validData(),
      familyId: "  family-001  ",
    });

    assert.equal(token.familyId, "family-001");
  });

  it("should reject an empty familyId", () => {
    const token = new RefreshToken({
      ...validData(),
      familyId: " ",
    });

    assert.ok(token.validateSync().errors.familyId);
  });

  it("should reject familyId longer than 100 characters", () => {
    const token = new RefreshToken({
      ...validData(),
      familyId: "a".repeat(101),
    });

    assert.ok(token.validateSync().errors.familyId);
  });

  it("should accept a valid expiration date", () => {
    const token = new RefreshToken(validData());
    assert.equal(token.validateSync(), undefined);
  });

  it("should reject an invalid expiration date", () => {
    const token = new RefreshToken({
      ...validData(),
      expiresAt: "not-a-date",
    });

    assert.ok(token.validateSync().errors.expiresAt);
  });

  it("should default revokedAt to null", () => {
    const token = new RefreshToken(validData());
    assert.equal(token.revokedAt, null);
  });

  it("should accept a valid revokedAt date", () => {
    const token = new RefreshToken({
      ...validData(),
      revokedAt: new Date("2027-01-01T00:00:00.000Z"),
    });

    assert.equal(token.validateSync(), undefined);
  });

  it("should default replacedByTokenId to null", () => {
    const token = new RefreshToken(validData());
    assert.equal(token.replacedByTokenId, null);
  });

  it("should accept a replacement token reference", () => {
    const token = new RefreshToken({
      ...validData(),
      replacedByTokenId: new mongoose.Types.ObjectId(),
    });

    assert.equal(token.validateSync(), undefined);
  });

  it("should default deviceName to null", () => {
    const token = new RefreshToken(validData());
    assert.equal(token.deviceName, null);
  });

  it("should trim deviceName", () => {
    const token = new RefreshToken({
      ...validData(),
      deviceName: "  MacBook Air  ",
    });

    assert.equal(token.deviceName, "MacBook Air");
  });

  it("should reject deviceName longer than 100 characters", () => {
    const token = new RefreshToken({
      ...validData(),
      deviceName: "a".repeat(101),
    });

    assert.ok(token.validateSync().errors.deviceName);
  });

  it("should default userAgent to null", () => {
    const token = new RefreshToken(validData());
    assert.equal(token.userAgent, null);
  });

  it("should reject userAgent longer than 500 characters", () => {
    const token = new RefreshToken({
      ...validData(),
      userAgent: "a".repeat(501),
    });

    assert.ok(token.validateSync().errors.userAgent);
  });

  it("should default ipAddress to null", () => {
    const token = new RefreshToken(validData());
    assert.equal(token.ipAddress, null);
  });

  it("should accept an IPv4 address", () => {
    const token = new RefreshToken({
      ...validData(),
      ipAddress: "192.168.1.10",
    });

    assert.equal(token.validateSync(), undefined);
  });

  it("should accept an IPv6 address within the field limit", () => {
    const token = new RefreshToken({
      ...validData(),
      ipAddress: "2001:db8::1",
    });

    assert.equal(token.validateSync(), undefined);
  });

  it("should reject ipAddress longer than 45 characters", () => {
    const token = new RefreshToken({
      ...validData(),
      ipAddress: "a".repeat(46),
    });

    assert.ok(token.validateSync().errors.ipAddress);
  });

  it("should default lastUsedAt to null", () => {
    const token = new RefreshToken(validData());
    assert.equal(token.lastUsedAt, null);
  });

  it("should accept a valid lastUsedAt date", () => {
    const token = new RefreshToken({
      ...validData(),
      lastUsedAt: new Date("2027-01-01T00:00:00.000Z"),
    });

    assert.equal(token.validateSync(), undefined);
  });

  it("should reference the User model", () => {
    assert.equal(RefreshToken.schema.path("userId").options.ref, "User");
  });

  it("should reference the RefreshToken model for replacement", () => {
    assert.equal(
      RefreshToken.schema.path("replacedByTokenId").options.ref,
      "RefreshToken",
    );
  });

  it("should make userId immutable", () => {
    assert.equal(RefreshToken.schema.path("userId").options.immutable, true);
  });

  it("should make tokenHash immutable", () => {
    assert.equal(RefreshToken.schema.path("tokenHash").options.immutable, true);
  });

  it("should make familyId immutable", () => {
    assert.equal(RefreshToken.schema.path("familyId").options.immutable, true);
  });

  it("should define the unique token hash index", () => {
    const index = RefreshToken.schema
      .indexes()
      .find(
        ([fields, options]) =>
          fields.tokenHash === 1 && options.unique === true,
      );

    assert.ok(index);
  });

  it("should define the user session lookup index", () => {
    const index = RefreshToken.schema
      .indexes()
      .find(([fields]) => fields.userId === 1 && fields.revokedAt === 1);

    assert.ok(index);
  });

  it("should define the token family index", () => {
    const index = RefreshToken.schema
      .indexes()
      .find(([fields]) => fields.familyId === 1);

    assert.ok(index);
  });

  it("should define the expiration TTL index", () => {
    const index = RefreshToken.schema
      .indexes()
      .find(
        ([fields, options]) =>
          fields.expiresAt === 1 && options.expireAfterSeconds === 0,
      );

    assert.ok(index);
  });

  it("should enable timestamps", () => {
    assert.equal(RefreshToken.schema.options.timestamps, true);
  });

  it("should disable the version key", () => {
    assert.equal(RefreshToken.schema.options.versionKey, false);
  });
});
