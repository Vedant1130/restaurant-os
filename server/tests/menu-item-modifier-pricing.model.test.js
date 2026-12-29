import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import MenuItemModifierPricing from "../src/modules/menu-item-modifier-pricing/menu-item-modifier-pricing.model.js";

describe("Menu Item Modifier Pricing Model", () => {
  const validData = () => ({
    restaurantId: new mongoose.Types.ObjectId(),
    branchId: new mongoose.Types.ObjectId(),
    menuItemId: new mongoose.Types.ObjectId(),
    modifierGroupId: new mongoose.Types.ObjectId(),
    modifierOptionId: new mongoose.Types.ObjectId(),
    priceAdjustmentMinor: 5000,
  });

  it("should create a valid pricing record", () => {
    const pricing = new MenuItemModifierPricing(validData());
    assert.equal(pricing.validateSync(), undefined);
  });

  it("should require restaurantId", () => {
    const data = validData();
    delete data.restaurantId;

    const pricing = new MenuItemModifierPricing(data);
    assert.ok(pricing.validateSync().errors.restaurantId);
  });

  it("should require branchId", () => {
    const data = validData();
    delete data.branchId;

    const pricing = new MenuItemModifierPricing(data);
    assert.ok(pricing.validateSync().errors.branchId);
  });

  it("should require menuItemId", () => {
    const data = validData();
    delete data.menuItemId;

    const pricing = new MenuItemModifierPricing(data);
    assert.ok(pricing.validateSync().errors.menuItemId);
  });

  it("should require modifierGroupId", () => {
    const data = validData();
    delete data.modifierGroupId;

    const pricing = new MenuItemModifierPricing(data);
    assert.ok(pricing.validateSync().errors.modifierGroupId);
  });

  it("should require modifierOptionId", () => {
    const data = validData();
    delete data.modifierOptionId;

    const pricing = new MenuItemModifierPricing(data);
    assert.ok(pricing.validateSync().errors.modifierOptionId);
  });

  it("should require priceAdjustmentMinor", () => {
    const data = validData();
    delete data.priceAdjustmentMinor;

    const pricing = new MenuItemModifierPricing(data);
    assert.ok(pricing.validateSync().errors.priceAdjustmentMinor);
  });

  it("should accept a positive price adjustment", () => {
    const pricing = new MenuItemModifierPricing({
      ...validData(),
      priceAdjustmentMinor: 2500,
    });

    assert.equal(pricing.validateSync(), undefined);
  });

  it("should accept zero price adjustment", () => {
    const pricing = new MenuItemModifierPricing({
      ...validData(),
      priceAdjustmentMinor: 0,
    });

    assert.equal(pricing.validateSync(), undefined);
  });

  it("should accept a negative price adjustment", () => {
    const pricing = new MenuItemModifierPricing({
      ...validData(),
      priceAdjustmentMinor: -1500,
    });

    assert.equal(pricing.validateSync(), undefined);
  });

  it("should reject decimal price adjustment", () => {
    const pricing = new MenuItemModifierPricing({
      ...validData(),
      priceAdjustmentMinor: 100.5,
    });

    assert.ok(pricing.validateSync().errors.priceAdjustmentMinor);
  });

  it("should reject price adjustment above the safe integer limit", () => {
    const pricing = new MenuItemModifierPricing({
      ...validData(),
      priceAdjustmentMinor: Number.MAX_SAFE_INTEGER + 1,
    });

    assert.ok(pricing.validateSync().errors.priceAdjustmentMinor);
  });

  it("should accept the maximum safe integer adjustment", () => {
    const pricing = new MenuItemModifierPricing({
      ...validData(),
      priceAdjustmentMinor: Number.MAX_SAFE_INTEGER,
    });

    assert.equal(pricing.validateSync(), undefined);
  });

  it("should accept the minimum safe integer adjustment", () => {
    const pricing = new MenuItemModifierPricing({
      ...validData(),
      priceAdjustmentMinor: Number.MIN_SAFE_INTEGER,
    });

    assert.equal(pricing.validateSync(), undefined);
  });

  it("should reject a non-numeric price adjustment", () => {
    const pricing = new MenuItemModifierPricing({
      ...validData(),
      priceAdjustmentMinor: "free",
    });

    assert.ok(pricing.validateSync().errors.priceAdjustmentMinor);
  });

  it("should default status to active", () => {
    const pricing = new MenuItemModifierPricing(validData());
    assert.equal(pricing.status, "active");
  });

  it("should accept active status", () => {
    const pricing = new MenuItemModifierPricing({
      ...validData(),
      status: "active",
    });

    assert.equal(pricing.validateSync(), undefined);
  });

  it("should accept inactive status", () => {
    const pricing = new MenuItemModifierPricing({
      ...validData(),
      status: "inactive",
    });

    assert.equal(pricing.validateSync(), undefined);
  });

  it("should reject invalid status", () => {
    const pricing = new MenuItemModifierPricing({
      ...validData(),
      status: "deleted",
    });

    assert.ok(pricing.validateSync().errors.status);
  });

  it("should define the unique branch menu item group and option index", () => {
    const index = MenuItemModifierPricing.schema
      .indexes()
      .find(
        ([fields, options]) =>
          fields.branchId === 1 &&
          fields.menuItemId === 1 &&
          fields.modifierGroupId === 1 &&
          fields.modifierOptionId === 1 &&
          options.unique === true,
      );

    assert.ok(index);
  });

  it("should define the restaurant branch status index", () => {
    const index = MenuItemModifierPricing.schema
      .indexes()
      .find(
        ([fields]) =>
          fields.restaurantId === 1 &&
          fields.branchId === 1 &&
          fields.status === 1,
      );

    assert.ok(index);
  });

  it("should define the restaurant menu item group status index", () => {
    const index = MenuItemModifierPricing.schema
      .indexes()
      .find(
        ([fields]) =>
          fields.restaurantId === 1 &&
          fields.menuItemId === 1 &&
          fields.modifierGroupId === 1 &&
          fields.status === 1,
      );

    assert.ok(index);
  });

  it("should reference the Restaurant model", () => {
    assert.equal(
      MenuItemModifierPricing.schema.path("restaurantId").options.ref,
      "Restaurant",
    );
  });

  it("should reference the Branch model", () => {
    assert.equal(
      MenuItemModifierPricing.schema.path("branchId").options.ref,
      "Branch",
    );
  });

  it("should reference the MenuItem model", () => {
    assert.equal(
      MenuItemModifierPricing.schema.path("menuItemId").options.ref,
      "MenuItem",
    );
  });

  it("should reference the ModifierGroup model", () => {
    assert.equal(
      MenuItemModifierPricing.schema.path("modifierGroupId").options.ref,
      "ModifierGroup",
    );
  });

  it("should make restaurantId immutable", () => {
    assert.equal(
      MenuItemModifierPricing.schema.path("restaurantId").options.immutable,
      true,
    );
  });

  it("should make branchId immutable", () => {
    assert.equal(
      MenuItemModifierPricing.schema.path("branchId").options.immutable,
      true,
    );
  });

  it("should make menuItemId immutable", () => {
    assert.equal(
      MenuItemModifierPricing.schema.path("menuItemId").options.immutable,
      true,
    );
  });

  it("should make modifierGroupId immutable", () => {
    assert.equal(
      MenuItemModifierPricing.schema.path("modifierGroupId").options.immutable,
      true,
    );
  });

  it("should make modifierOptionId immutable", () => {
    assert.equal(
      MenuItemModifierPricing.schema.path("modifierOptionId").options.immutable,
      true,
    );
  });

  it("should enable timestamps", () => {
    assert.equal(MenuItemModifierPricing.schema.options.timestamps, true);
  });

  it("should disable the version key", () => {
    assert.equal(MenuItemModifierPricing.schema.options.versionKey, false);
  });
});
