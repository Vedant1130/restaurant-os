import { describe, it } from "node:test";
import assert from "node:assert/strict";

import User from "../src/modules/users/user.model.js";

describe("User Model", () => {
  it("should create a valid user", () => {
    const user = new User({
      name: "Vedant Saparia",
      email: "vedant@example.com",
      passwordHash: "hashed-password",
    });

    assert.equal(user.validateSync(), undefined);
  });

  it("should normalize email to lowercase", () => {
    const user = new User({
      name: "Test User",
      email: "TEST@EXAMPLE.COM",
      passwordHash: "hashed-password",
    });

    assert.equal(user.email, "test@example.com");
  });

  it("should require name", () => {
    const user = new User({
      email: "test@example.com",
      passwordHash: "hashed-password",
    });

    assert.ok(user.validateSync().errors.name);
  });

  it("should require password hash", () => {
    const user = new User({
      name: "Test User",
      email: "test@example.com",
    });

    assert.ok(user.validateSync().errors.passwordHash);
  });

  it("should default status to pending", () => {
    const user = new User({
      name: "Test User",
      email: "test@example.com",
      passwordHash: "hashed-password",
    });

    assert.equal(user.status, "pending");
  });

  it("should reject an invalid email", () => {
    const user = new User({
      name: "Test User",
      email: "invalid-email",
      passwordHash: "hashed-password",
    });

    assert.ok(user.validateSync().errors.email);
  });

  it("should not select passwordHash by default", () => {
    assert.equal(User.schema.path("passwordHash").options.select, false);
  });
});
