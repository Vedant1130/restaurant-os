import test, { describe } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import PreparationStation from "../src/modules/preparation-stations/preparation-station.model.js";

const restaurantId = new mongoose.Types.ObjectId();
const branchId = new mongoose.Types.ObjectId();
const departmentId = new mongoose.Types.ObjectId();

const validStation = () => ({
  restaurantId,
  branchId,
  name: "Food Kitchen",
  code: "FOOD_KITCHEN",
  description: "Main food preparation station",
  departmentIds: [departmentId],
  status: "active",
  sortOrder: 1,
});

describe("Preparation Station Model", () => {
  test("should create a valid preparation station", async () => {
    const station = new PreparationStation(validStation());
    await assert.doesNotReject(station.validate());
  });

  test("should require restaurantId", async () => {
    const station = new PreparationStation({
      branchId,
      name: "Food Kitchen",
      code: "FOOD_KITCHEN",
    });

    await assert.rejects(station.validate());
  });

  test("should require branchId", async () => {
    const station = new PreparationStation({
      restaurantId,
      name: "Food Kitchen",
      code: "FOOD_KITCHEN",
    });

    await assert.rejects(station.validate());
  });

  test("should require station name", async () => {
    const station = new PreparationStation({
      restaurantId,
      branchId,
      code: "FOOD_KITCHEN",
    });

    await assert.rejects(station.validate());
  });

  test("should require station code", async () => {
    const station = new PreparationStation({
      restaurantId,
      branchId,
      name: "Food Kitchen",
    });

    await assert.rejects(station.validate());
  });

  test("should normalize station code to uppercase", async () => {
    const station = new PreparationStation({
      restaurantId,
      branchId,
      name: "Food Kitchen",
      code: "food_kitchen",
    });

    await station.validate();
    assert.equal(station.code, "FOOD_KITCHEN");
  });

  test("should trim station name", async () => {
    const station = new PreparationStation({
      restaurantId,
      branchId,
      name: "  Food Kitchen  ",
      code: "FOOD_KITCHEN",
    });

    await station.validate();
    assert.equal(station.name, "Food Kitchen");
  });

  test("should reject an invalid station code", async () => {
    const station = new PreparationStation({
      restaurantId,
      branchId,
      name: "Food Kitchen",
      code: "FOOD-KITCHEN",
    });

    await assert.rejects(station.validate());
  });

  test("should reject an invalid station status", async () => {
    const station = new PreparationStation({
      ...validStation(),
      status: "pending",
    });

    await assert.rejects(station.validate());
  });

  test("should default status to active", () => {
    const station = new PreparationStation({
      restaurantId,
      branchId,
      name: "Food Kitchen",
      code: "FOOD_KITCHEN",
    });

    assert.equal(station.status, "active");
  });

  test("should default departmentIds to an empty array", () => {
    const station = new PreparationStation({
      restaurantId,
      branchId,
      name: "Food Kitchen",
      code: "FOOD_KITCHEN",
    });

    assert.deepEqual(station.departmentIds, []);
  });

  test("should allow multiple department assignments", async () => {
    const station = new PreparationStation({
      ...validStation(),
      departmentIds: [departmentId, new mongoose.Types.ObjectId()],
    });

    await assert.doesNotReject(station.validate());
    assert.equal(station.departmentIds.length, 2);
  });

  test("should reject duplicate department IDs", async () => {
    const station = new PreparationStation({
      ...validStation(),
      departmentIds: [departmentId, departmentId],
    });

    await assert.rejects(station.validate());
  });

  test("should default sortOrder to zero", () => {
    const station = new PreparationStation({
      restaurantId,
      branchId,
      name: "Food Kitchen",
      code: "FOOD_KITCHEN",
    });

    assert.equal(station.sortOrder, 0);
  });

  test("should reject negative sortOrder", async () => {
    const station = new PreparationStation({
      ...validStation(),
      sortOrder: -1,
    });

    await assert.rejects(station.validate());
  });

  test("should default description to null", () => {
    const station = new PreparationStation({
      restaurantId,
      branchId,
      name: "Food Kitchen",
      code: "FOOD_KITCHEN",
    });

    assert.equal(station.description, null);
  });

  test("should define a unique branch station code index", () => {
    const indexes = PreparationStation.schema.indexes();

    const stationIndex = indexes.find(
      ([fields, options]) =>
        fields.restaurantId === 1 &&
        fields.branchId === 1 &&
        fields.code === 1 &&
        options.name === "unique_preparation_station_code_per_branch",
    );

    assert.ok(stationIndex);
    assert.equal(stationIndex[1].unique, true);
  });

  test("should define branch status and sort index", () => {
    const indexes = PreparationStation.schema.indexes();

    const stationIndex = indexes.find(
      ([fields, options]) =>
        fields.restaurantId === 1 &&
        fields.branchId === 1 &&
        fields.status === 1 &&
        fields.sortOrder === 1 &&
        options.name === "preparation_station_branch_status_sort",
    );

    assert.ok(stationIndex);
  });
});
