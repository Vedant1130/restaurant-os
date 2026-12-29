import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import MenuItemAvailability from "../src/modules/menu-item-availability/menu-item-availability.model.js";

describe("Menu Item Availability Model", () => {
  const validData = () => ({
    restaurantId: new mongoose.Types.ObjectId(),
    branchId: new mongoose.Types.ObjectId(),
    menuItemId: new mongoose.Types.ObjectId(),
    updatedBy: new mongoose.Types.ObjectId(),
    status: "unavailable",
  });

  it("should create a valid availability record", () => {
    const availability = new MenuItemAvailability(validData());
    assert.equal(availability.validateSync(), undefined);
  });

  it("should require restaurantId", () => {
    const data = validData();
    delete data.restaurantId;

    const availability = new MenuItemAvailability(data);
    assert.ok(availability.validateSync().errors.restaurantId);
  });

  it("should require branchId", () => {
    const data = validData();
    delete data.branchId;

    const availability = new MenuItemAvailability(data);
    assert.ok(availability.validateSync().errors.branchId);
  });

  it("should require menuItemId", () => {
    const data = validData();
    delete data.menuItemId;

    const availability = new MenuItemAvailability(data);
    assert.ok(availability.validateSync().errors.menuItemId);
  });

  it("should require updatedBy", () => {
    const data = validData();
    delete data.updatedBy;

    const availability = new MenuItemAvailability(data);
    assert.ok(availability.validateSync().errors.updatedBy);
  });

  it("should require status", () => {
    const data = validData();
    delete data.status;

    const availability = new MenuItemAvailability(data);
    assert.ok(availability.validateSync().errors.status);
  });

  it("should accept available status", () => {
    const availability = new MenuItemAvailability({
      ...validData(),
      status: "available",
    });

    assert.equal(availability.validateSync(), undefined);
  });

  it("should accept unavailable status", () => {
    const availability = new MenuItemAvailability({
      ...validData(),
      status: "unavailable",
    });

    assert.equal(availability.validateSync(), undefined);
  });

  it("should reject invalid status", () => {
    const availability = new MenuItemAvailability({
      ...validData(),
      status: "out_of_stock",
    });

    assert.ok(availability.validateSync().errors.status);
  });

  it("should default reason to null", () => {
    const availability = new MenuItemAvailability(validData());
    assert.equal(availability.reason, null);
  });

  it("should trim reason", () => {
    const availability = new MenuItemAvailability({
      ...validData(),
      reason: "  Out of stock  ",
    });

    assert.equal(availability.reason, "Out of stock");
  });

  it("should reject reason longer than 200 characters", () => {
    const availability = new MenuItemAvailability({
      ...validData(),
      reason: "a".repeat(201),
    });

    assert.ok(availability.validateSync().errors.reason);
  });

  it("should default notes to null", () => {
    const availability = new MenuItemAvailability(validData());
    assert.equal(availability.notes, null);
  });

  it("should trim notes", () => {
    const availability = new MenuItemAvailability({
      ...validData(),
      notes: "  Waiting for fresh stock  ",
    });

    assert.equal(availability.notes, "Waiting for fresh stock");
  });

  it("should reject notes longer than 500 characters", () => {
    const availability = new MenuItemAvailability({
      ...validData(),
      notes: "a".repeat(501),
    });

    assert.ok(availability.validateSync().errors.notes);
  });

  it("should default unavailableUntil to null", () => {
    const availability = new MenuItemAvailability(validData());
    assert.equal(availability.unavailableUntil, null);
  });

  it("should accept a valid unavailableUntil date", () => {
    const availability = new MenuItemAvailability({
      ...validData(),
      unavailableUntil: new Date("2027-01-01T10:00:00.000Z"),
    });

    assert.equal(availability.validateSync(), undefined);
  });

  it("should reject invalid unavailableUntil date", () => {
    const availability = new MenuItemAvailability({
      ...validData(),
      unavailableUntil: "not-a-date",
    });

    assert.ok(availability.validateSync().errors.unavailableUntil);
  });

  it("should reject unavailableUntil for available status", async () => {
    const availability = new MenuItemAvailability({
      ...validData(),
      status: "available",
      unavailableUntil: new Date("2027-01-01T10:00:00.000Z"),
    });

    await assert.rejects(availability.validate(), (error) =>
      Boolean(error.errors.unavailableUntil),
    );
  });

  it("should allow null unavailableUntil for available status", () => {
    const availability = new MenuItemAvailability({
      ...validData(),
      status: "available",
      unavailableUntil: null,
    });

    assert.equal(availability.validateSync(), undefined);
  });

  it("should define the unique branch and menu item index", () => {
    const index = MenuItemAvailability.schema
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
    const index = MenuItemAvailability.schema
      .indexes()
      .find(
        ([fields]) =>
          fields.restaurantId === 1 &&
          fields.branchId === 1 &&
          fields.status === 1,
      );

    assert.ok(index);
  });

  it("should define the restaurant menu item status index", () => {
    const index = MenuItemAvailability.schema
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
      MenuItemAvailability.schema.path("restaurantId").options.ref,
      "Restaurant",
    );
  });

  it("should reference the Branch model", () => {
    assert.equal(
      MenuItemAvailability.schema.path("branchId").options.ref,
      "Branch",
    );
  });

  it("should reference the MenuItem model", () => {
    assert.equal(
      MenuItemAvailability.schema.path("menuItemId").options.ref,
      "MenuItem",
    );
  });

  it("should reference the User model for updatedBy", () => {
    assert.equal(
      MenuItemAvailability.schema.path("updatedBy").options.ref,
      "User",
    );
  });

  it("should make restaurantId immutable", () => {
    assert.equal(
      MenuItemAvailability.schema.path("restaurantId").options.immutable,
      true,
    );
  });

  it("should make branchId immutable", () => {
    assert.equal(
      MenuItemAvailability.schema.path("branchId").options.immutable,
      true,
    );
  });

  it("should make menuItemId immutable", () => {
    assert.equal(
      MenuItemAvailability.schema.path("menuItemId").options.immutable,
      true,
    );
  });

  it("should enable timestamps", () => {
    assert.equal(MenuItemAvailability.schema.options.timestamps, true);
  });

  it("should disable the version key", () => {
    assert.equal(MenuItemAvailability.schema.options.versionKey, false);
  });
});
