import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import Branch from "../src/modules/branches/branch.model.js";

describe("Branch Model", () => {
  const validData = {
    restaurantId: new mongoose.Types.ObjectId(),
    name: "FC Road Branch",
    code: "PUNE-FC-001",
    address: {
      street: "FC Road",
      city: "Pune",
      state: "Maharashtra",
      postalCode: "411004",
    },
  };

  it("should create a valid branch", async () => {
    const branch = new Branch(validData);
    await assert.doesNotReject(() => branch.validate());
  });

  it("should normalize branch code to uppercase", async () => {
    const branch = new Branch({
      ...validData,
      code: "pune-fc-001",
    });

    await branch.validate();
    assert.equal(branch.code, "PUNE-FC-001");
  });

  it("should require restaurantId", async () => {
    const branch = new Branch({
      ...validData,
      restaurantId: undefined,
    });

    await assert.rejects(
      () => branch.validate(),
      mongoose.Error.ValidationError,
    );
  });

  it("should require branch name", async () => {
    const branch = new Branch({
      ...validData,
      name: "",
    });

    await assert.rejects(
      () => branch.validate(),
      mongoose.Error.ValidationError,
    );
  });

  it("should require branch code", async () => {
    const branch = new Branch({
      ...validData,
      code: "",
    });

    await assert.rejects(
      () => branch.validate(),
      mongoose.Error.ValidationError,
    );
  });

  it("should require address", async () => {
    const branch = new Branch({
      ...validData,
      address: undefined,
    });

    await assert.rejects(
      () => branch.validate(),
      mongoose.Error.ValidationError,
    );
  });

  it("should default timezone to Asia/Kolkata", () => {
    const branch = new Branch(validData);

    assert.equal(branch.timezone, "Asia/Kolkata");
  });

  it("should default status to active", () => {
    const branch = new Branch(validData);

    assert.equal(branch.status, "active");
  });

  it("should define unique restaurant and code index", () => {
    const indexes = Branch.schema.indexes();

    assert.ok(
      indexes.some(
        ([fields, options]) =>
          fields.restaurantId === 1 &&
          fields.code === 1 &&
          options.unique === true,
      ),
    );
  });
});
