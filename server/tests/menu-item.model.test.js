import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import MenuItem from "../src/modules/menu-items/menu-item.model.js";

describe("Menu Item Model", () => {
  const validData = () => ({
    restaurantId: new mongoose.Types.ObjectId(),
    categoryId: new mongoose.Types.ObjectId(),
    name: "Paneer Tikka",
    basePriceMinor: 25000,
  });

  it("should create a valid menu item", () => {
    const item = new MenuItem(validData());

    assert.equal(item.validateSync(), undefined);
  });

  it("should require restaurantId", () => {
    const data = validData();
    delete data.restaurantId;

    const item = new MenuItem(data);

    assert.ok(item.validateSync().errors.restaurantId);
  });

  it("should require categoryId", () => {
    const data = validData();
    delete data.categoryId;

    const item = new MenuItem(data);

    assert.ok(item.validateSync().errors.categoryId);
  });

  it("should require menu item name", () => {
    const data = validData();
    delete data.name;

    const item = new MenuItem(data);

    assert.ok(item.validateSync().errors.name);
  });

  it("should require base price", () => {
    const data = validData();
    delete data.basePriceMinor;

    const item = new MenuItem(data);

    assert.ok(item.validateSync().errors.basePriceMinor);
  });

  it("should trim menu item name", () => {
    const item = new MenuItem({
      ...validData(),
      name: "  Paneer Tikka  ",
    });

    assert.equal(item.name, "Paneer Tikka");
  });

  it("should reject names shorter than 2 characters", () => {
    const item = new MenuItem({
      ...validData(),
      name: "A",
    });

    assert.ok(item.validateSync().errors.name);
  });

  it("should reject names longer than 150 characters", () => {
    const item = new MenuItem({
      ...validData(),
      name: "A".repeat(151),
    });

    assert.ok(item.validateSync().errors.name);
  });

  it("should default branchId to null", () => {
    const item = new MenuItem(validData());

    assert.equal(item.branchId, null);
  });

  it("should accept a branchId", () => {
    const item = new MenuItem({
      ...validData(),
      branchId: new mongoose.Types.ObjectId(),
    });

    assert.equal(item.validateSync(), undefined);
  });

  it("should default description to null", () => {
    const item = new MenuItem(validData());

    assert.equal(item.description, null);
  });

  it("should trim description", () => {
    const item = new MenuItem({
      ...validData(),
      description: "  Fresh paneer starter  ",
    });

    assert.equal(item.description, "Fresh paneer starter");
  });

  it("should reject descriptions longer than 1000 characters", () => {
    const item = new MenuItem({
      ...validData(),
      description: "A".repeat(1001),
    });

    assert.ok(item.validateSync().errors.description);
  });

  it("should default imageAssetId to null", () => {
    const item = new MenuItem(validData());

    assert.equal(item.imageAssetId, null);
  });

  it("should accept a valid imageAssetId", () => {
    const item = new MenuItem({
      ...validData(),
      imageAssetId: new mongoose.Types.ObjectId(),
    });

    assert.equal(item.validateSync(), undefined);
  });

  it("should accept zero base price", () => {
    const item = new MenuItem({
      ...validData(),
      basePriceMinor: 0,
    });

    assert.equal(item.validateSync(), undefined);
  });

  it("should reject negative base price", () => {
    const item = new MenuItem({
      ...validData(),
      basePriceMinor: -100,
    });

    assert.ok(item.validateSync().errors.basePriceMinor);
  });

  it("should reject decimal base price", () => {
    const item = new MenuItem({
      ...validData(),
      basePriceMinor: 100.5,
    });

    assert.ok(item.validateSync().errors.basePriceMinor);
  });

  it("should default currency to INR", () => {
    const item = new MenuItem(validData());

    assert.equal(item.currency, "INR");
  });

  it("should normalize currency to uppercase", () => {
    const item = new MenuItem({
      ...validData(),
      currency: "inr",
    });

    assert.equal(item.currency, "INR");
  });

  it("should reject invalid currency length", () => {
    const item = new MenuItem({
      ...validData(),
      currency: "IN",
    });

    assert.ok(item.validateSync().errors.currency);
  });

  it("should default departmentIds to an empty array", () => {
    const item = new MenuItem(validData());

    assert.deepEqual(item.departmentIds, []);
  });

  it("should accept multiple department IDs", () => {
    const item = new MenuItem({
      ...validData(),
      departmentIds: [
        new mongoose.Types.ObjectId(),
        new mongoose.Types.ObjectId(),
      ],
    });

    assert.equal(item.validateSync(), undefined);
  });

  it("should reject duplicate department IDs", () => {
    const departmentId = new mongoose.Types.ObjectId();

    const item = new MenuItem({
      ...validData(),
      departmentIds: [departmentId, departmentId],
    });

    assert.ok(item.validateSync().errors.departmentIds);
  });

  it("should reject more than 20 department IDs", () => {
    const item = new MenuItem({
      ...validData(),
      departmentIds: Array.from(
        { length: 21 },
        () => new mongoose.Types.ObjectId(),
      ),
    });

    assert.ok(item.validateSync().errors.departmentIds);
  });

  it("should default variants to an empty array", () => {
    const item = new MenuItem(validData());

    assert.deepEqual(item.variants, []);
  });

  it("should accept a valid variant", () => {
    const item = new MenuItem({
      ...validData(),
      variants: [
        {
          name: "Half",
          priceAdjustmentMinor: -5000,
        },
      ],
    });

    assert.equal(item.validateSync(), undefined);
  });

  it("should require variant name", () => {
    const item = new MenuItem({
      ...validData(),
      variants: [
        {
          priceAdjustmentMinor: 1000,
        },
      ],
    });

    assert.ok(item.validateSync().errors["variants.0.name"]);
  });

  it("should trim variant name", () => {
    const item = new MenuItem({
      ...validData(),
      variants: [{ name: "  Full  " }],
    });

    assert.equal(item.variants[0].name, "Full");
  });

  it("should default variant price adjustment to zero", () => {
    const item = new MenuItem({
      ...validData(),
      variants: [{ name: "Regular" }],
    });

    assert.equal(item.variants[0].priceAdjustmentMinor, 0);
  });

  it("should reject decimal variant price adjustment", () => {
    const item = new MenuItem({
      ...validData(),
      variants: [
        {
          name: "Regular",
          priceAdjustmentMinor: 10.5,
        },
      ],
    });

    assert.ok(item.validateSync().errors["variants.0.priceAdjustmentMinor"]);
  });

  it("should default variant status to active", () => {
    const item = new MenuItem({
      ...validData(),
      variants: [{ name: "Regular" }],
    });

    assert.equal(item.variants[0].status, "active");
  });

  it("should reject more than 50 variants", () => {
    const item = new MenuItem({
      ...validData(),
      variants: Array.from({ length: 51 }, (_, index) => ({
        name: `Variant ${index + 1}`,
      })),
    });

    assert.ok(item.validateSync().errors.variants);
  });

  it("should default modifierGroupIds to an empty array", () => {
    const item = new MenuItem(validData());

    assert.deepEqual(item.modifierGroupIds, []);
  });

  it("should accept modifier group IDs", () => {
    const item = new MenuItem({
      ...validData(),
      modifierGroupIds: [new mongoose.Types.ObjectId()],
    });

    assert.equal(item.validateSync(), undefined);
  });

  it("should reject duplicate modifier group IDs", () => {
    const modifierGroupId = new mongoose.Types.ObjectId();

    const item = new MenuItem({
      ...validData(),
      modifierGroupIds: [modifierGroupId, modifierGroupId],
    });

    assert.ok(item.validateSync().errors.modifierGroupIds);
  });

  it("should default availability to available", () => {
    const item = new MenuItem(validData());

    assert.equal(item.availability.isAvailable, true);
    assert.equal(item.availability.availableFrom, null);
    assert.equal(item.availability.availableUntil, null);
  });

  it("should accept unavailable status", () => {
    const item = new MenuItem({
      ...validData(),
      availability: {
        isAvailable: false,
      },
    });

    assert.equal(item.availability.isAvailable, false);
    assert.equal(item.validateSync(), undefined);
  });

  it("should default status to active", () => {
    const item = new MenuItem(validData());

    assert.equal(item.status, "active");
  });

  it("should accept inactive status", () => {
    const item = new MenuItem({
      ...validData(),
      status: "inactive",
    });

    assert.equal(item.validateSync(), undefined);
  });

  it("should reject invalid status", () => {
    const item = new MenuItem({
      ...validData(),
      status: "deleted",
    });

    assert.ok(item.validateSync().errors.status);
  });

  it("should define the category and status index", () => {
    const index = MenuItem.schema
      .indexes()
      .find(
        ([fields]) =>
          fields.restaurantId === 1 &&
          fields.branchId === 1 &&
          fields.categoryId === 1 &&
          fields.status === 1,
      );

    assert.ok(index);
  });

  it("should define the department and status index", () => {
    const index = MenuItem.schema
      .indexes()
      .find(
        ([fields]) =>
          fields.restaurantId === 1 &&
          fields.branchId === 1 &&
          fields.departmentIds === 1 &&
          fields.status === 1,
      );

    assert.ok(index);
  });

  it("should define the restaurant and name index", () => {
    const index = MenuItem.schema
      .indexes()
      .find(([fields]) => fields.restaurantId === 1 && fields.name === 1);

    assert.ok(index);
  });
});
