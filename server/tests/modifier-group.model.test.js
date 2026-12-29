import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import ModifierGroup from "../src/modules/modifier-groups/modifier-group.model.js";

describe("Modifier Group Model", () => {
  const validData = () => ({
    restaurantId: new mongoose.Types.ObjectId(),
    name: "Pizza Size",
    options: [
      { name: "Small", priceAdjustmentMinor: 0 },
      { name: "Medium", priceAdjustmentMinor: 10000 },
      { name: "Large", priceAdjustmentMinor: 20000 },
    ],
  });

  it("should create a valid modifier group", () => {
    const group = new ModifierGroup(validData());

    assert.equal(group.validateSync(), undefined);
  });

  it("should require restaurantId", () => {
    const data = validData();
    delete data.restaurantId;

    const group = new ModifierGroup(data);

    assert.ok(group.validateSync().errors.restaurantId);
  });

  it("should require modifier group name", () => {
    const data = validData();
    delete data.name;

    const group = new ModifierGroup(data);

    assert.ok(group.validateSync().errors.name);
  });

  it("should trim modifier group name", () => {
    const group = new ModifierGroup({
      ...validData(),
      name: "  Pizza Size  ",
    });

    assert.equal(group.name, "Pizza Size");
  });

  it("should reject names shorter than 2 characters", () => {
    const group = new ModifierGroup({
      ...validData(),
      name: "A",
    });

    assert.ok(group.validateSync().errors.name);
  });

  it("should reject names longer than 100 characters", () => {
    const group = new ModifierGroup({
      ...validData(),
      name: "A".repeat(101),
    });

    assert.ok(group.validateSync().errors.name);
  });

  it("should default branchId to null", () => {
    const group = new ModifierGroup(validData());

    assert.equal(group.branchId, null);
  });

  it("should accept a branchId", () => {
    const group = new ModifierGroup({
      ...validData(),
      branchId: new mongoose.Types.ObjectId(),
    });

    assert.equal(group.validateSync(), undefined);
  });

  it("should default description to null", () => {
    const group = new ModifierGroup(validData());

    assert.equal(group.description, null);
  });

  it("should trim description", () => {
    const group = new ModifierGroup({
      ...validData(),
      description: "  Select your preferred size  ",
    });

    assert.equal(group.description, "Select your preferred size");
  });

  it("should reject descriptions longer than 500 characters", () => {
    const group = new ModifierGroup({
      ...validData(),
      description: "A".repeat(501),
    });

    assert.ok(group.validateSync().errors.description);
  });

  it("should default selectionType to single", () => {
    const group = new ModifierGroup(validData());

    assert.equal(group.selectionType, "single");
  });

  it("should accept single selection type", () => {
    const group = new ModifierGroup({
      ...validData(),
      selectionType: "single",
    });

    assert.equal(group.validateSync(), undefined);
  });

  it("should accept multiple selection type", () => {
    const group = new ModifierGroup({
      ...validData(),
      selectionType: "multiple",
      maxSelections: 2,
    });

    assert.equal(group.validateSync(), undefined);
  });

  it("should reject invalid selection type", () => {
    const group = new ModifierGroup({
      ...validData(),
      selectionType: "unlimited",
    });

    assert.ok(group.validateSync().errors.selectionType);
  });

  it("should default isRequired to false", () => {
    const group = new ModifierGroup(validData());

    assert.equal(group.isRequired, false);
  });

  it("should accept required modifier group", () => {
    const group = new ModifierGroup({
      ...validData(),
      isRequired: true,
      minSelections: 1,
    });

    assert.equal(group.validateSync(), undefined);
  });

  it("should default minSelections to zero", () => {
    const group = new ModifierGroup(validData());

    assert.equal(group.minSelections, 0);
  });

  it("should reject negative minSelections", () => {
    const group = new ModifierGroup({
      ...validData(),
      minSelections: -1,
    });

    assert.ok(group.validateSync().errors.minSelections);
  });

  it("should reject decimal minSelections", () => {
    const group = new ModifierGroup({
      ...validData(),
      minSelections: 1.5,
    });

    assert.ok(group.validateSync().errors.minSelections);
  });

  it("should default maxSelections to one", () => {
    const group = new ModifierGroup(validData());

    assert.equal(group.maxSelections, 1);
  });

  it("should reject zero maxSelections", () => {
    const group = new ModifierGroup({
      ...validData(),
      maxSelections: 0,
    });

    assert.ok(group.validateSync().errors.maxSelections);
  });

  it("should reject decimal maxSelections", () => {
    const group = new ModifierGroup({
      ...validData(),
      maxSelections: 1.5,
    });

    assert.ok(group.validateSync().errors.maxSelections);
  });

  it("should reject required group with zero minimum selections", async () => {
    const group = new ModifierGroup({
      ...validData(),
      isRequired: true,
      minSelections: 0,
    });

    await assert.rejects(group.validate(), (error) =>
      Boolean(error.errors.minSelections),
    );
  });

  it("should reject maximum selections below minimum selections", async () => {
    const group = new ModifierGroup({
      ...validData(),
      selectionType: "multiple",
      minSelections: 2,
      maxSelections: 1,
    });

    await assert.rejects(group.validate(), (error) =>
      Boolean(error.errors.maxSelections),
    );
  });

  it("should reject single selection group with maximum above one", async () => {
    const group = new ModifierGroup({
      ...validData(),
      selectionType: "single",
      maxSelections: 2,
    });

    await assert.rejects(group.validate(), (error) =>
      Boolean(error.errors.maxSelections),
    );
  });

  it("should reject maximum selections above available option count", async () => {
    const group = new ModifierGroup({
      ...validData(),
      selectionType: "multiple",
      maxSelections: 4,
    });

    await assert.rejects(group.validate(), (error) =>
      Boolean(error.errors.maxSelections),
    );
  });

  it("should default options to an empty array", () => {
    const data = validData();
    delete data.options;

    const group = new ModifierGroup(data);

    assert.deepEqual(group.options, []);
  });

  it("should reject a group without options", () => {
    const group = new ModifierGroup({
      ...validData(),
      options: [],
    });

    assert.ok(group.validateSync().errors.options);
  });

  it("should accept a valid modifier option", () => {
    const group = new ModifierGroup(validData());

    assert.equal(group.validateSync(), undefined);
  });

  it("should require modifier option name", () => {
    const group = new ModifierGroup({
      ...validData(),
      options: [{ priceAdjustmentMinor: 1000 }],
    });

    assert.ok(group.validateSync().errors["options.0.name"]);
  });

  it("should trim modifier option name", () => {
    const group = new ModifierGroup({
      ...validData(),
      options: [{ name: "  Extra Cheese  " }],
    });

    assert.equal(group.options[0].name, "Extra Cheese");
  });

  it("should reject modifier option names longer than 100 characters", () => {
    const group = new ModifierGroup({
      ...validData(),
      options: [{ name: "A".repeat(101) }],
    });

    assert.ok(group.validateSync().errors["options.0.name"]);
  });

  it("should default option price adjustment to zero", () => {
    const group = new ModifierGroup({
      ...validData(),
      options: [{ name: "Regular" }],
    });

    assert.equal(group.options[0].priceAdjustmentMinor, 0);
  });

  it("should reject negative option price adjustment", () => {
    const group = new ModifierGroup({
      ...validData(),
      options: [
        {
          name: "Extra Cheese",
          priceAdjustmentMinor: -100,
        },
      ],
    });

    assert.ok(group.validateSync().errors["options.0.priceAdjustmentMinor"]);
  });

  it("should reject decimal option price adjustment", () => {
    const group = new ModifierGroup({
      ...validData(),
      options: [
        {
          name: "Extra Cheese",
          priceAdjustmentMinor: 10.5,
        },
      ],
    });

    assert.ok(group.validateSync().errors["options.0.priceAdjustmentMinor"]);
  });

  it("should default option status to active", () => {
    const group = new ModifierGroup({
      ...validData(),
      options: [{ name: "Regular" }],
    });

    assert.equal(group.options[0].status, "active");
  });

  it("should accept inactive modifier option", () => {
    const group = new ModifierGroup({
      ...validData(),
      options: [
        {
          name: "Extra Cheese",
          status: "inactive",
        },
      ],
    });

    assert.equal(group.validateSync(), undefined);
  });

  it("should reject invalid modifier option status", () => {
    const group = new ModifierGroup({
      ...validData(),
      options: [
        {
          name: "Extra Cheese",
          status: "deleted",
        },
      ],
    });

    assert.ok(group.validateSync().errors["options.0.status"]);
  });

  it("should reject duplicate modifier option names ignoring case", () => {
    const group = new ModifierGroup({
      ...validData(),
      options: [{ name: "Extra Cheese" }, { name: "extra cheese" }],
    });

    assert.ok(group.validateSync().errors.options);
  });

  it("should reject more than 100 modifier options", () => {
    const group = new ModifierGroup({
      ...validData(),
      options: Array.from({ length: 101 }, (_, index) => ({
        name: `Option ${index + 1}`,
      })),
    });

    assert.ok(group.validateSync().errors.options);
  });

  it("should default status to active", () => {
    const group = new ModifierGroup(validData());

    assert.equal(group.status, "active");
  });

  it("should accept inactive group status", () => {
    const group = new ModifierGroup({
      ...validData(),
      status: "inactive",
    });

    assert.equal(group.validateSync(), undefined);
  });

  it("should reject invalid group status", () => {
    const group = new ModifierGroup({
      ...validData(),
      status: "deleted",
    });

    assert.ok(group.validateSync().errors.status);
  });

  it("should default sortOrder to zero", () => {
    const group = new ModifierGroup(validData());

    assert.equal(group.sortOrder, 0);
  });

  it("should reject negative sortOrder", () => {
    const group = new ModifierGroup({
      ...validData(),
      sortOrder: -1,
    });

    assert.ok(group.validateSync().errors.sortOrder);
  });

  it("should reject decimal sortOrder", () => {
    const group = new ModifierGroup({
      ...validData(),
      sortOrder: 1.5,
    });

    assert.ok(group.validateSync().errors.sortOrder);
  });

  it("should define the restaurant branch status and sort index", () => {
    const index = ModifierGroup.schema
      .indexes()
      .find(
        ([fields]) =>
          fields.restaurantId === 1 &&
          fields.branchId === 1 &&
          fields.status === 1 &&
          fields.sortOrder === 1,
      );

    assert.ok(index);
  });

  it("should define the restaurant and name index", () => {
    const index = ModifierGroup.schema
      .indexes()
      .find(([fields]) => fields.restaurantId === 1 && fields.name === 1);

    assert.ok(index);
  });
});
