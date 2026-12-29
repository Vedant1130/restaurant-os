import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import MenuItemModifier from "../src/modules/menu-item-modifiers/menu-item-modifier.model.js";

describe("Menu Item Modifier Model", () => {
  const validData = () => ({
    restaurantId: new mongoose.Types.ObjectId(),
    menuItemId: new mongoose.Types.ObjectId(),
    modifierGroupId: new mongoose.Types.ObjectId(),
  });

  it("should create a valid mapping", () => {
    const mapping = new MenuItemModifier(validData());
    assert.equal(mapping.validateSync(), undefined);
  });

  it("should require restaurantId", () => {
    const data = validData();
    delete data.restaurantId;

    const mapping = new MenuItemModifier(data);
    assert.ok(mapping.validateSync().errors.restaurantId);
  });

  it("should require menuItemId", () => {
    const data = validData();
    delete data.menuItemId;

    const mapping = new MenuItemModifier(data);
    assert.ok(mapping.validateSync().errors.menuItemId);
  });

  it("should require modifierGroupId", () => {
    const data = validData();
    delete data.modifierGroupId;

    const mapping = new MenuItemModifier(data);
    assert.ok(mapping.validateSync().errors.modifierGroupId);
  });

  it("should default isRequiredOverride to null", () => {
    const mapping = new MenuItemModifier(validData());
    assert.equal(mapping.isRequiredOverride, null);
  });

  it("should accept true isRequiredOverride", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      isRequiredOverride: true,
    });

    assert.equal(mapping.isRequiredOverride, true);
    assert.equal(mapping.validateSync(), undefined);
  });

  it("should accept false isRequiredOverride", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      isRequiredOverride: false,
    });

    assert.equal(mapping.isRequiredOverride, false);
    assert.equal(mapping.validateSync(), undefined);
  });

  it("should default minSelectionsOverride to null", () => {
    const mapping = new MenuItemModifier(validData());
    assert.equal(mapping.minSelectionsOverride, null);
  });

  it("should accept a valid minimum selection override", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      minSelectionsOverride: 1,
    });

    assert.equal(mapping.validateSync(), undefined);
  });

  it("should accept zero minimum selection override", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      minSelectionsOverride: 0,
    });

    assert.equal(mapping.validateSync(), undefined);
  });

  it("should reject negative minimum selection override", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      minSelectionsOverride: -1,
    });

    assert.ok(mapping.validateSync().errors.minSelectionsOverride);
  });

  it("should reject decimal minimum selection override", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      minSelectionsOverride: 1.5,
    });

    assert.ok(mapping.validateSync().errors.minSelectionsOverride);
  });

  it("should default maxSelectionsOverride to null", () => {
    const mapping = new MenuItemModifier(validData());
    assert.equal(mapping.maxSelectionsOverride, null);
  });

  it("should accept a valid maximum selection override", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      maxSelectionsOverride: 3,
    });

    assert.equal(mapping.validateSync(), undefined);
  });

  it("should reject zero maximum selection override", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      maxSelectionsOverride: 0,
    });

    assert.ok(mapping.validateSync().errors.maxSelectionsOverride);
  });

  it("should reject negative maximum selection override", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      maxSelectionsOverride: -1,
    });

    assert.ok(mapping.validateSync().errors.maxSelectionsOverride);
  });

  it("should reject decimal maximum selection override", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      maxSelectionsOverride: 1.5,
    });

    assert.ok(mapping.validateSync().errors.maxSelectionsOverride);
  });

  it("should reject maximum below minimum when both are provided", async () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      minSelectionsOverride: 3,
      maxSelectionsOverride: 2,
    });

    await assert.rejects(mapping.validate(), (error) =>
      Boolean(error.errors.maxSelectionsOverride),
    );
  });

  it("should accept equal minimum and maximum overrides", async () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      minSelectionsOverride: 2,
      maxSelectionsOverride: 2,
    });

    await mapping.validate();
  });

  it("should allow minimum override without maximum override", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      minSelectionsOverride: 2,
    });

    assert.equal(mapping.validateSync(), undefined);
  });

  it("should allow maximum override without minimum override", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      maxSelectionsOverride: 3,
    });

    assert.equal(mapping.validateSync(), undefined);
  });

  it("should default sortOrder to zero", () => {
    const mapping = new MenuItemModifier(validData());
    assert.equal(mapping.sortOrder, 0);
  });

  it("should accept a valid sortOrder", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      sortOrder: 5,
    });

    assert.equal(mapping.validateSync(), undefined);
  });

  it("should reject negative sortOrder", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      sortOrder: -1,
    });

    assert.ok(mapping.validateSync().errors.sortOrder);
  });

  it("should reject decimal sortOrder", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      sortOrder: 1.5,
    });

    assert.ok(mapping.validateSync().errors.sortOrder);
  });

  it("should default status to active", () => {
    const mapping = new MenuItemModifier(validData());
    assert.equal(mapping.status, "active");
  });

  it("should accept inactive status", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      status: "inactive",
    });

    assert.equal(mapping.validateSync(), undefined);
  });

  it("should reject invalid status", () => {
    const mapping = new MenuItemModifier({
      ...validData(),
      status: "deleted",
    });

    assert.ok(mapping.validateSync().errors.status);
  });

  it("should define the unique menu item and modifier group index", () => {
    const index = MenuItemModifier.schema
      .indexes()
      .find(
        ([fields, options]) =>
          fields.menuItemId === 1 &&
          fields.modifierGroupId === 1 &&
          options.unique === true,
      );

    assert.ok(index);
  });

  it("should define the restaurant menu item status and sort index", () => {
    const index = MenuItemModifier.schema
      .indexes()
      .find(
        ([fields]) =>
          fields.restaurantId === 1 &&
          fields.menuItemId === 1 &&
          fields.status === 1 &&
          fields.sortOrder === 1,
      );

    assert.ok(index);
  });

  it("should define the restaurant modifier group lookup index", () => {
    const index = MenuItemModifier.schema
      .indexes()
      .find(
        ([fields]) =>
          fields.restaurantId === 1 &&
          fields.modifierGroupId === 1 &&
          fields.status === 1,
      );

    assert.ok(index);
  });
});
