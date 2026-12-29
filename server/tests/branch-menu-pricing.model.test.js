import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import BranchMenuPricing from "../src/modules/branch-menu-pricing/branch-menu-pricing.model.js";

describe("Branch Menu Pricing Model", () => {
  const validData = () => ({
    restaurantId: new mongoose.Types.ObjectId(),
    branchId: new mongoose.Types.ObjectId(),
    menuItemId: new mongoose.Types.ObjectId(),
    priceMinor: 22000,
  });

  it("should create a valid branch menu pricing record", () => {
    const pricing = new BranchMenuPricing(validData());
    assert.equal(pricing.validateSync(), undefined);
  });

  it("should require restaurantId", () => {
    const data = validData();
    delete data.restaurantId;

    const pricing = new BranchMenuPricing(data);
    assert.ok(pricing.validateSync().errors.restaurantId);
  });

  it("should require branchId", () => {
    const data = validData();
    delete data.branchId;

    const pricing = new BranchMenuPricing(data);
    assert.ok(pricing.validateSync().errors.branchId);
  });

  it("should require menuItemId", () => {
    const data = validData();
    delete data.menuItemId;

    const pricing = new BranchMenuPricing(data);
    assert.ok(pricing.validateSync().errors.menuItemId);
  });

  it("should require priceMinor", () => {
    const data = validData();
    delete data.priceMinor;

    const pricing = new BranchMenuPricing(data);
    assert.ok(pricing.validateSync().errors.priceMinor);
  });

  it("should accept a positive integer price in minor units", () => {
    const pricing = new BranchMenuPricing({
      ...validData(),
      priceMinor: 15000,
    });

    assert.equal(pricing.validateSync(), undefined);
  });

  it("should accept zero price for complimentary items", () => {
    const pricing = new BranchMenuPricing({
      ...validData(),
      priceMinor: 0,
    });

    assert.equal(pricing.validateSync(), undefined);
  });

  it("should reject negative price", () => {
    const pricing = new BranchMenuPricing({
      ...validData(),
      priceMinor: -100,
    });

    assert.ok(pricing.validateSync().errors.priceMinor);
  });

  it("should reject decimal price", () => {
    const pricing = new BranchMenuPricing({
      ...validData(),
      priceMinor: 100.5,
    });

    assert.ok(pricing.validateSync().errors.priceMinor);
  });

  it("should reject price above the safe integer limit", () => {
    const pricing = new BranchMenuPricing({
      ...validData(),
      priceMinor: Number.MAX_SAFE_INTEGER + 1,
    });

    assert.ok(pricing.validateSync().errors.priceMinor);
  });

  it("should accept the maximum safe integer price", () => {
    const pricing = new BranchMenuPricing({
      ...validData(),
      priceMinor: Number.MAX_SAFE_INTEGER,
    });

    assert.equal(pricing.validateSync(), undefined);
  });

  it("should default status to active", () => {
    const pricing = new BranchMenuPricing(validData());
    assert.equal(pricing.status, "active");
  });

  it("should accept active status", () => {
    const pricing = new BranchMenuPricing({
      ...validData(),
      status: "active",
    });

    assert.equal(pricing.validateSync(), undefined);
  });

  it("should accept inactive status", () => {
    const pricing = new BranchMenuPricing({
      ...validData(),
      status: "inactive",
    });

    assert.equal(pricing.validateSync(), undefined);
  });

  it("should reject invalid status", () => {
    const pricing = new BranchMenuPricing({
      ...validData(),
      status: "deleted",
    });

    assert.ok(pricing.validateSync().errors.status);
  });

  it("should define the unique branch and menu item index", () => {
    const index = BranchMenuPricing.schema
      .indexes()
      .find(
        ([fields, options]) =>
          fields.branchId === 1 &&
          fields.menuItemId === 1 &&
          options.unique === true,
      );

    assert.ok(index);
  });

  it("should define the restaurant branch status index", () => {
    const index = BranchMenuPricing.schema
      .indexes()
      .find(
        ([fields]) =>
          fields.restaurantId === 1 &&
          fields.branchId === 1 &&
          fields.status === 1,
      );

    assert.ok(index);
  });

  it("should define the restaurant menu item branch pricing index", () => {
    const index = BranchMenuPricing.schema
      .indexes()
      .find(
        ([fields]) =>
          fields.restaurantId === 1 &&
          fields.menuItemId === 1 &&
          fields.status === 1,
      );

    assert.ok(index);
  });

  it("should reference the Restaurant model", () => {
    assert.equal(
      BranchMenuPricing.schema.path("restaurantId").options.ref,
      "Restaurant",
    );
  });

  it("should reference the Branch model", () => {
    assert.equal(
      BranchMenuPricing.schema.path("branchId").options.ref,
      "Branch",
    );
  });

  it("should reference the MenuItem model", () => {
    assert.equal(
      BranchMenuPricing.schema.path("menuItemId").options.ref,
      "MenuItem",
    );
  });

  it("should make restaurantId immutable", () => {
    assert.equal(
      BranchMenuPricing.schema.path("restaurantId").options.immutable,
      true,
    );
  });

  it("should make branchId immutable", () => {
    assert.equal(
      BranchMenuPricing.schema.path("branchId").options.immutable,
      true,
    );
  });

  it("should make menuItemId immutable", () => {
    assert.equal(
      BranchMenuPricing.schema.path("menuItemId").options.immutable,
      true,
    );
  });

  it("should enable timestamps", () => {
    assert.equal(BranchMenuPricing.schema.options.timestamps, true);
  });

  it("should disable the version key", () => {
    assert.equal(BranchMenuPricing.schema.options.versionKey, false);
  });
});
