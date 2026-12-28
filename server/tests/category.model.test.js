import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import Category from "../src/modules/categories/category.model.js";

describe("Category Model", () => {
  const validData = () => ({
    restaurantId: new mongoose.Types.ObjectId(),
    name: "Main Course",
  });

  it("should create a valid category", () => {
    const category = new Category(validData());

    assert.equal(category.validateSync(), undefined);
  });

  it("should require restaurantId", () => {
    const data = validData();
    delete data.restaurantId;

    const category = new Category(data);

    assert.ok(category.validateSync().errors.restaurantId);
  });

  it("should require category name", () => {
    const data = validData();
    delete data.name;

    const category = new Category(data);

    assert.ok(category.validateSync().errors.name);
  });

  it("should trim category name", () => {
    const category = new Category({
      ...validData(),
      name: "  Main Course  ",
    });

    assert.equal(category.name, "Main Course");
  });

  it("should reject category names shorter than 2 characters", () => {
    const category = new Category({
      ...validData(),
      name: "A",
    });

    assert.ok(category.validateSync().errors.name);
  });

  it("should reject category names longer than 100 characters", () => {
    const category = new Category({
      ...validData(),
      name: "A".repeat(101),
    });

    assert.ok(category.validateSync().errors.name);
  });

  it("should default branchId to null", () => {
    const category = new Category(validData());

    assert.equal(category.branchId, null);
  });

  it("should accept a branchId", () => {
    const category = new Category({
      ...validData(),
      branchId: new mongoose.Types.ObjectId(),
    });

    assert.equal(category.validateSync(), undefined);
  });

  it("should default description to null", () => {
    const category = new Category(validData());

    assert.equal(category.description, null);
  });

  it("should trim description", () => {
    const category = new Category({
      ...validData(),
      description: "  Food categories  ",
    });

    assert.equal(category.description, "Food categories");
  });

  it("should reject descriptions longer than 500 characters", () => {
    const category = new Category({
      ...validData(),
      description: "A".repeat(501),
    });

    assert.ok(category.validateSync().errors.description);
  });

  it("should default sortOrder to zero", () => {
    const category = new Category(validData());

    assert.equal(category.sortOrder, 0);
  });

  it("should accept a valid sortOrder", () => {
    const category = new Category({
      ...validData(),
      sortOrder: 5,
    });

    assert.equal(category.validateSync(), undefined);
  });

  it("should reject negative sortOrder", () => {
    const category = new Category({
      ...validData(),
      sortOrder: -1,
    });

    assert.ok(category.validateSync().errors.sortOrder);
  });

  it("should reject decimal sortOrder", () => {
    const category = new Category({
      ...validData(),
      sortOrder: 1.5,
    });

    assert.ok(category.validateSync().errors.sortOrder);
  });

  it("should default status to active", () => {
    const category = new Category(validData());

    assert.equal(category.status, "active");
  });

  it("should accept inactive status", () => {
    const category = new Category({
      ...validData(),
      status: "inactive",
    });

    assert.equal(category.validateSync(), undefined);
  });

  it("should reject invalid status", () => {
    const category = new Category({
      ...validData(),
      status: "deleted",
    });

    assert.ok(category.validateSync().errors.status);
  });

  it("should define a unique restaurant-wide category index", () => {
    const index = Category.schema
      .indexes()
      .find(([fields]) => fields.restaurantId === 1 && fields.name === 1);

    assert.ok(index);
    assert.equal(index[1].unique, true);
    assert.deepEqual(index[1].partialFilterExpression, {
      branchId: null,
    });
  });

  it("should define a unique branch-specific category index", () => {
    const index = Category.schema
      .indexes()
      .find(
        ([fields]) =>
          fields.restaurantId === 1 &&
          fields.branchId === 1 &&
          fields.name === 1,
      );

    assert.ok(index);
    assert.equal(index[1].unique, true);
  });

  it("should define the category status and sort index", () => {
    const index = Category.schema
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
});
