import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import User from "../src/modules/users/user.model.js";

describe("User Model", () => {
  it("should create a valid user", async () => {
    const user = new User({
      name: "Vedant Saparia",
      email: "vedant@example.com",
      passwordHash: "hashed-password",
    });

    await assert.doesNotReject(() => user.validate());
  });

  it("should normalize email to lowercase", async () => {
    const user = new User({
      name: "Test User",
      email: "TEST@EXAMPLE.COM",
      passwordHash: "hashed-password",
    });

    await user.validate();
    assert.equal(user.email, "test@example.com");
  });

  it("should require name", async () => {
    const user = new User({
      email: "test@example.com",
      passwordHash: "hashed-password",
    });

    await assert.rejects(() => user.validate(), mongoose.Error.ValidationError);
  });

  it("should require password hash", async () => {
    const user = new User({
      name: "Test User",
      email: "test@example.com",
    });

    await assert.rejects(() => user.validate(), mongoose.Error.ValidationError);
  });

  it("should default status to pending", () => {
    const user = new User({
      name: "Test User",
      email: "test@example.com",
      passwordHash: "hashed-password",
    });

    assert.equal(user.status, "pending");
  });

  it("should reject an invalid email", async () => {
    const user = new User({
      name: "Test User",
      email: "invalid-email",
      passwordHash: "hashed-password",
    });

    await assert.rejects(() => user.validate(), mongoose.Error.ValidationError);
  });

  it("should not select passwordHash by default", () => {
    assert.equal(User.schema.path("passwordHash").options.select, false);
  });
});
