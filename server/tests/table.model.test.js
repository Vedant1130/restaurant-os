import test, { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import Table from "../src/modules/tables/table.model.js";

const validTableData = {
  restaurantId: new mongoose.Types.ObjectId(),
  branchId: new mongoose.Types.ObjectId(),
  tableNumber: "T01",
  name: "Window Table",
  capacity: 4,
  area: "Indoor",
};

describe("Table Model", () => {
  it("should create a valid table", async () => {
    const table = new Table(validTableData);

    await assert.doesNotReject(table.validate());
  });

  it("should require restaurantId", async () => {
    const table = new Table({
      ...validTableData,
      restaurantId: undefined,
    });

    await assert.rejects(table.validate(), (error) => {
      assert.ok(error.errors.restaurantId);
      return true;
    });
  });

  it("should require branchId", async () => {
    const table = new Table({
      ...validTableData,
      branchId: undefined,
    });

    await assert.rejects(table.validate(), (error) => {
      assert.ok(error.errors.branchId);
      return true;
    });
  });

  it("should require table number", async () => {
    const table = new Table({
      ...validTableData,
      tableNumber: undefined,
    });

    await assert.rejects(table.validate(), (error) => {
      assert.ok(error.errors.tableNumber);
      return true;
    });
  });

  it("should normalize table number to uppercase", () => {
    const table = new Table({
      ...validTableData,
      tableNumber: "table-a",
    });

    assert.equal(table.tableNumber, "TABLE-A");
  });

  it("should trim table number", () => {
    const table = new Table({
      ...validTableData,
      tableNumber: "  T01  ",
    });

    assert.equal(table.tableNumber, "T01");
  });

  it("should require table capacity", async () => {
    const table = new Table({
      ...validTableData,
      capacity: undefined,
    });

    await assert.rejects(table.validate(), (error) => {
      assert.ok(error.errors.capacity);
      return true;
    });
  });

  it("should reject zero capacity", async () => {
    const table = new Table({
      ...validTableData,
      capacity: 0,
    });

    await assert.rejects(table.validate(), (error) => {
      assert.ok(error.errors.capacity);
      return true;
    });
  });

  it("should reject negative capacity", async () => {
    const table = new Table({
      ...validTableData,
      capacity: -2,
    });

    await assert.rejects(table.validate(), (error) => {
      assert.ok(error.errors.capacity);
      return true;
    });
  });

  it("should reject decimal capacity", async () => {
    const table = new Table({
      ...validTableData,
      capacity: 2.5,
    });

    await assert.rejects(table.validate(), (error) => {
      assert.ok(error.errors.capacity);
      return true;
    });
  });

  it("should reject invalid table status", async () => {
    const table = new Table({
      ...validTableData,
      status: "occupied",
    });

    await assert.rejects(table.validate(), (error) => {
      assert.ok(error.errors.status);
      return true;
    });
  });

  it("should default status to active", () => {
    const table = new Table(validTableData);

    assert.equal(table.status, "active");
  });

  it("should default sortOrder to zero", () => {
    const table = new Table(validTableData);

    assert.equal(table.sortOrder, 0);
  });

  it("should define a unique branch and table number index", () => {
    const indexes = Table.schema.indexes();

    const uniqueIndex = indexes.find(
      ([fields, options]) =>
        fields.branchId === 1 &&
        fields.tableNumber === 1 &&
        options.unique === true,
    );

    assert.ok(uniqueIndex);
    assert.equal(uniqueIndex[1].name, "unique_table_number_per_branch");
  });

  it("should define restaurant branch status and sort index", () => {
    const indexes = Table.schema.indexes();

    const statusIndex = indexes.find(
      ([fields]) =>
        fields.restaurantId === 1 &&
        fields.branchId === 1 &&
        fields.status === 1 &&
        fields.sortOrder === 1,
    );

    assert.ok(statusIndex);
    assert.equal(statusIndex[1].name, "restaurant_branch_table_status_sort");
  });
});
