import test, { describe } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import Department from "../src/modules/departments/department.model.js";

const restaurantId = new mongoose.Types.ObjectId();

const validDepartment = () => ({
  restaurantId,
  name: "Drinks",
  code: "DRINKS",
  description: "All beverages",
  status: "active",
  sortOrder: 1,
});

describe("Department Model", () => {
  test("should create a valid department", async () => {
    const department = new Department(validDepartment());

    await assert.doesNotReject(department.validate());
  });

  test("should require restaurantId", async () => {
    const department = new Department({
      name: "Drinks",
      code: "DRINKS",
    });

    await assert.rejects(department.validate());
  });

  test("should require department name", async () => {
    const department = new Department({
      restaurantId,
      code: "DRINKS",
    });

    await assert.rejects(department.validate());
  });

  test("should require department code", async () => {
    const department = new Department({
      restaurantId,
      name: "Drinks",
    });

    await assert.rejects(department.validate());
  });

  test("should normalize department code to uppercase", async () => {
    const department = new Department({
      restaurantId,
      name: "Drinks",
      code: "drinks",
    });

    await department.validate();

    assert.equal(department.code, "DRINKS");
  });

  test("should trim department name", async () => {
    const department = new Department({
      restaurantId,
      name: "  Drinks  ",
      code: "DRINKS",
    });

    await department.validate();

    assert.equal(department.name, "Drinks");
  });

  test("should reject an invalid department code", async () => {
    const department = new Department({
      restaurantId,
      name: "Drinks",
      code: "DRINKS-FOOD",
    });

    await assert.rejects(department.validate());
  });

  test("should reject department names shorter than 2 characters", async () => {
    const department = new Department({
      restaurantId,
      name: "D",
      code: "DRINKS",
    });

    await assert.rejects(department.validate());
  });

  test("should reject an invalid department status", async () => {
    const department = new Department({
      ...validDepartment(),
      status: "pending",
    });

    await assert.rejects(department.validate());
  });

  test("should default status to active", () => {
    const department = new Department({
      restaurantId,
      name: "Food",
      code: "FOOD",
    });

    assert.equal(department.status, "active");
  });

  test("should default sortOrder to zero", () => {
    const department = new Department({
      restaurantId,
      name: "Food",
      code: "FOOD",
    });

    assert.equal(department.sortOrder, 0);
  });

  test("should reject negative sortOrder", async () => {
    const department = new Department({
      ...validDepartment(),
      sortOrder: -1,
    });

    await assert.rejects(department.validate());
  });

  test("should define a unique restaurant and code index", () => {
    const indexes = Department.schema.indexes();

    const departmentIndex = indexes.find(
      ([fields, options]) =>
        fields.restaurantId === 1 &&
        fields.code === 1 &&
        options.name === "unique_department_code_per_restaurant",
    );

    assert.ok(departmentIndex);
    assert.equal(departmentIndex[1].unique, true);
  });

  test("should define restaurant status and sort index", () => {
    const indexes = Department.schema.indexes();

    const departmentIndex = indexes.find(
      ([fields, options]) =>
        fields.restaurantId === 1 &&
        fields.status === 1 &&
        fields.sortOrder === 1 &&
        options.name === "department_restaurant_status_sort",
    );

    assert.ok(departmentIndex);
  });

  test("should default description to null", () => {
    const department = new Department({
      restaurantId,
      name: "Food",
      code: "FOOD",
    });

    assert.equal(department.description, null);
  });
});
