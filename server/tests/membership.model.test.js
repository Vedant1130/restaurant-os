import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import Membership from "../src/modules/memberships/membership.model.js";

describe("Membership Model", () => {
  const validData = {
    userId: new mongoose.Types.ObjectId(),
    restaurantId: new mongoose.Types.ObjectId(),
    role: "manager",
  };

  it("should create a valid membership", async () => {
    const membership = new Membership(validData);

    await assert.doesNotReject(() => membership.validate());
  });

  it("should require userId", async () => {
    const membership = new Membership({
      ...validData,
      userId: undefined,
    });

    await assert.rejects(
      () => membership.validate(),
      mongoose.Error.ValidationError,
    );
  });

  it("should require restaurantId", async () => {
    const membership = new Membership({
      ...validData,
      restaurantId: undefined,
    });

    await assert.rejects(
      () => membership.validate(),
      mongoose.Error.ValidationError,
    );
  });

  it("should require a valid role", async () => {
    const membership = new Membership({
      ...validData,
      role: "super_admin",
    });

    await assert.rejects(
      () => membership.validate(),
      mongoose.Error.ValidationError,
    );
  });

  it("should default access scope to all_branches", () => {
    const membership = new Membership(validData);

    assert.equal(membership.accessScope, "all_branches");
  });

  it("should default branchIds to an empty array", () => {
    const membership = new Membership(validData);

    assert.deepEqual(membership.branchIds, []);
  });

  it("should allow selected branch access with branch IDs", async () => {
    const membership = new Membership({
      ...validData,
      accessScope: "selected_branches",
      branchIds: [new mongoose.Types.ObjectId()],
    });

    await assert.doesNotReject(() => membership.validate());
  });

  it("should reject selected branch access without branch IDs", async () => {
    const membership = new Membership({
      ...validData,
      accessScope: "selected_branches",
      branchIds: [],
    });

    await assert.rejects(
      () => membership.validate(),
      mongoose.Error.ValidationError,
    );
  });

  it("should reject branch IDs with all_branches access", async () => {
    const membership = new Membership({
      ...validData,
      accessScope: "all_branches",
      branchIds: [new mongoose.Types.ObjectId()],
    });

    await assert.rejects(
      () => membership.validate(),
      mongoose.Error.ValidationError,
    );
  });

  it("should reject duplicate branch IDs", async () => {
    const branchId = new mongoose.Types.ObjectId();

    const membership = new Membership({
      ...validData,
      accessScope: "selected_branches",
      branchIds: [branchId, branchId],
    });

    await assert.rejects(
      () => membership.validate(),
      mongoose.Error.ValidationError,
    );
  });

  it("should default status to invited", () => {
    const membership = new Membership(validData);

    assert.equal(membership.status, "invited");
  });

  it("should define a unique user and restaurant index", () => {
    const indexes = Membership.schema.indexes();

    assert.ok(
      indexes.some(
        ([fields, options]) =>
          fields.userId === 1 &&
          fields.restaurantId === 1 &&
          options.unique === true,
      ),
    );
  });
});
