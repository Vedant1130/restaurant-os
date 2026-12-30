import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

import {
  signAccessToken,
  verifyAccessToken,
} from "../src/utils/jwt.js";

const TEST_SECRET = "test-secret-that-is-at-least-32-characters-long";

const originalEnv = { ...process.env };

describe("JWT Utility", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = TEST_SECRET;
    process.env.JWT_ACCESS_TOKEN_EXPIRES_IN = "15m";
    process.env.JWT_ISSUER = "restaurant-os-api";
    process.env.JWT_AUDIENCE = "restaurant-os-clients";
  });

  afterEach(() => {
    for (const key of [
      "JWT_SECRET",
      "JWT_ACCESS_TOKEN_EXPIRES_IN",
      "JWT_ISSUER",
      "JWT_AUDIENCE",
    ]) {
      if (originalEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnv[key];
      }
    }
  });

  it("should generate a valid access token", () => {
    const token = signAccessToken("user-123");

    assert.equal(typeof token, "string");
    assert.ok(token.length > 0);
  });

  it("should verify a valid access token", () => {
    const token = signAccessToken("user-123");
    const payload = verifyAccessToken(token);

    assert.equal(payload.sub, "user-123");
  });

  it("should include the configured issuer", () => {
    const token = signAccessToken("user-123");
    const payload = verifyAccessToken(token);

    assert.equal(payload.iss, "restaurant-os-api");
  });

  it("should include the configured audience", () => {
    const token = signAccessToken("user-123");
    const payload = verifyAccessToken(token);

    assert.equal(payload.aud, "restaurant-os-clients");
  });

  it("should expire after the configured duration", () => {
    const token = signAccessToken("user-123");
    const payload = jwt.decode(token);

    assert.equal(payload.exp - payload.iat, 15 * 60);
  });

  it("should reject signing without a user ID", () => {
    assert.throws(
      () => signAccessToken(),
      /User ID is required/,
    );
  });

  it("should reject an empty user ID", () => {
    assert.throws(
      () => signAccessToken(""),
      /User ID is required/,
    );
  });

  it("should reject a missing JWT secret", () => {
    delete process.env.JWT_SECRET;

    assert.throws(
      () => signAccessToken("user-123"),
      /JWT_SECRET must be configured/,
    );
  });

  it("should reject a weak JWT secret", () => {
    process.env.JWT_SECRET = "short-secret";

    assert.throws(
      () => signAccessToken("user-123"),
      /JWT_SECRET must be configured/,
    );
  });

  it("should reject a missing issuer", () => {
    delete process.env.JWT_ISSUER;

    assert.throws(
      () => signAccessToken("user-123"),
      /JWT_ISSUER and JWT_AUDIENCE/,
    );
  });

  it("should reject a missing audience", () => {
    delete process.env.JWT_AUDIENCE;

    assert.throws(
      () => signAccessToken("user-123"),
      /JWT_ISSUER and JWT_AUDIENCE/,
    );
  });

  it("should reject a missing token", () => {
    assert.throws(
      () => verifyAccessToken(),
      /A valid access token is required/,
    );
  });

  it("should reject an empty token", () => {
    assert.throws(
      () => verifyAccessToken(""),
      /A valid access token is required/,
    );
  });

  it("should reject an invalid token", () => {
    assert.throws(
      () => verifyAccessToken("invalid.token.value"),
    );
  });

  it("should reject a token signed with another secret", () => {
    const token = jwt.sign(
      { sub: "user-123" },
      "another-secret-that-is-at-least-32-characters-long",
      {
        algorithm: "HS256",
        expiresIn: "15m",
        issuer: "restaurant-os-api",
        audience: "restaurant-os-clients",
      },
    );

    assert.throws(
      () => verifyAccessToken(token),
    );
  });

  it("should reject an expired token", () => {
    const token = jwt.sign(
      { sub: "user-123" },
      TEST_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "-1s",
        issuer: "restaurant-os-api",
        audience: "restaurant-os-clients",
      },
    );

    assert.throws(
      () => verifyAccessToken(token),
      /jwt expired/,
    );
  });

  it("should reject a token with the wrong issuer", () => {
    const token = jwt.sign(
      { sub: "user-123" },
      TEST_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "15m",
        issuer: "wrong-issuer",
        audience: "restaurant-os-clients",
      },
    );

    assert.throws(
      () => verifyAccessToken(token),
      /jwt issuer invalid/,
    );
  });

  it("should reject a token with the wrong audience", () => {
    const token = jwt.sign(
      { sub: "user-123" },
      TEST_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "15m",
        issuer: "restaurant-os-api",
        audience: "wrong-audience",
      },
    );

    assert.throws(
      () => verifyAccessToken(token),
      /jwt audience invalid/,
    );
  });
});
