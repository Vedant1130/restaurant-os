
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import MenuItemSchedule from "../src/modules/menu-item-schedules/menu-item-schedule.model.js";

describe("Menu Item Schedule Model", () => {
  const validData = () => ({
    restaurantId: new mongoose.Types.ObjectId(),
    branchId: new mongoose.Types.ObjectId(),
    menuItemId: new mongoose.Types.ObjectId(),
    name: "Breakfast Schedule",
    daysOfWeek: ["monday", "tuesday", "wednesday"],
    startTime: "07:00",
    endTime: "11:00",
    endsNextDay: false,
  });

  it("should create a valid schedule", () => {
    const schedule = new MenuItemSchedule(validData());
    assert.equal(schedule.validateSync(), undefined);
  });

  it("should require restaurantId", () => {
    const data = validData();
    delete data.restaurantId;

    const schedule = new MenuItemSchedule(data);
    assert.ok(schedule.validateSync().errors.restaurantId);
  });

  it("should require branchId", () => {
    const data = validData();
    delete data.branchId;

    const schedule = new MenuItemSchedule(data);
    assert.ok(schedule.validateSync().errors.branchId);
  });

  it("should require menuItemId", () => {
    const data = validData();
    delete data.menuItemId;

    const schedule = new MenuItemSchedule(data);
    assert.ok(schedule.validateSync().errors.menuItemId);
  });

  it("should require schedule name", () => {
    const data = validData();
    delete data.name;

    const schedule = new MenuItemSchedule(data);
    assert.ok(schedule.validateSync().errors.name);
  });

  it("should trim schedule name", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      name: "  Breakfast  ",
    });

    assert.equal(schedule.name, "Breakfast");
  });

  it("should reject schedule names shorter than 2 characters", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      name: "A",
    });

    assert.ok(schedule.validateSync().errors.name);
  });

  it("should reject schedule names longer than 100 characters", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      name: "A".repeat(101),
    });

    assert.ok(schedule.validateSync().errors.name);
  });

  it("should require daysOfWeek", () => {
    const data = validData();
    delete data.daysOfWeek;

    const schedule = new MenuItemSchedule(data);
    assert.ok(schedule.validateSync().errors.daysOfWeek);
  });

  it("should reject an empty daysOfWeek array", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      daysOfWeek: [],
    });

    assert.ok(schedule.validateSync().errors.daysOfWeek);
  });

  it("should accept all valid weekdays", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      daysOfWeek: [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
      ],
    });

    assert.equal(schedule.validateSync(), undefined);
  });

  it("should reject an invalid weekday", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      daysOfWeek: ["monday", "funday"],
    });

    assert.ok(schedule.validateSync().errors["daysOfWeek.1"]);
  });

  it("should reject duplicate weekdays", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      daysOfWeek: ["monday", "monday"],
    });

    assert.ok(schedule.validateSync().errors.daysOfWeek);
  });

  it("should require startTime", () => {
    const data = validData();
    delete data.startTime;

    const schedule = new MenuItemSchedule(data);
    assert.ok(schedule.validateSync().errors.startTime);
  });

  it("should require endTime", () => {
    const data = validData();
    delete data.endTime;

    const schedule = new MenuItemSchedule(data);
    assert.ok(schedule.validateSync().errors.endTime);
  });

  it("should accept valid HH:mm times", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      startTime: "09:30",
      endTime: "17:45",
    });

    assert.equal(schedule.validateSync(), undefined);
  });

  it("should accept midnight as a valid time", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      startTime: "00:00",
      endTime: "01:00",
    });

    assert.equal(schedule.validateSync(), undefined);
  });

  it("should accept 23:59 as a valid time", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      startTime: "22:00",
      endTime: "23:59",
    });

    assert.equal(schedule.validateSync(), undefined);
  });

  it("should reject invalid startTime format", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      startTime: "7:00",
    });

    assert.ok(schedule.validateSync().errors.startTime);
  });

  it("should reject invalid endTime format", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      endTime: "25:00",
    });

    assert.ok(schedule.validateSync().errors.endTime);
  });

  it("should reject invalid minute values", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      startTime: "10:60",
    });

    assert.ok(schedule.validateSync().errors.startTime);
  });

  it("should default endsNextDay to false", () => {
    const data = validData();
    delete data.endsNextDay;

    const schedule = new MenuItemSchedule(data);
    assert.equal(schedule.endsNextDay, false);
  });

  it("should accept a valid overnight schedule", async () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      startTime: "22:00",
      endTime: "02:00",
      endsNextDay: true,
    });

    await assert.doesNotReject(schedule.validate());
  });

  it("should reject an overnight schedule without endsNextDay", async () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      startTime: "22:00",
      endTime: "02:00",
      endsNextDay: false,
    });

    await assert.rejects(
      schedule.validate(),
      (error) => Boolean(error.errors.endsNextDay),
    );
  });

  it("should reject endsNextDay for a normal daytime schedule", async () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      startTime: "09:00",
      endTime: "17:00",
      endsNextDay: true,
    });

    await assert.rejects(
      schedule.validate(),
      (error) => Boolean(error.errors.endsNextDay),
    );
  });

  it("should reject identical startTime and endTime", async () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      startTime: "09:00",
      endTime: "09:00",
    });

    await assert.rejects(
      schedule.validate(),
      (error) => Boolean(error.errors.endTime),
    );
  });

  it("should default validFrom to null", () => {
    const schedule = new MenuItemSchedule(validData());
    assert.equal(schedule.validFrom, null);
  });

  it("should default validUntil to null", () => {
    const schedule = new MenuItemSchedule(validData());
    assert.equal(schedule.validUntil, null);
  });

  it("should accept a valid date range", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      validFrom: new Date("2027-01-01T00:00:00.000Z"),
      validUntil: new Date("2027-01-31T00:00:00.000Z"),
    });

    assert.equal(schedule.validateSync(), undefined);
  });

  it("should accept equal validFrom and validUntil dates", () => {
    const date = new Date("2027-01-01T00:00:00.000Z");

    const schedule = new MenuItemSchedule({
      ...validData(),
      validFrom: date,
      validUntil: date,
    });

    assert.equal(schedule.validateSync(), undefined);
  });

  it("should reject validUntil earlier than validFrom", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      validFrom: new Date("2027-01-31T00:00:00.000Z"),
      validUntil: new Date("2027-01-01T00:00:00.000Z"),
    });

    assert.ok(schedule.validateSync().errors.validUntil);
  });

  it("should default status to active", () => {
    const schedule = new MenuItemSchedule(validData());
    assert.equal(schedule.status, "active");
  });

  it("should accept inactive status", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      status: "inactive",
    });

    assert.equal(schedule.validateSync(), undefined);
  });

  it("should reject invalid status", () => {
    const schedule = new MenuItemSchedule({
      ...validData(),
      status: "deleted",
    });

    assert.ok(schedule.validateSync().errors.status);
  });

  it("should define the restaurant branch menu item status index", () => {
    const index = MenuItemSchedule.schema.indexes().find(
      ([fields]) =>
        fields.restaurantId === 1 &&
        fields.branchId === 1 &&
        fields.menuItemId === 1 &&
        fields.status === 1,
    );

    assert.ok(index);
  });

  it("should define the restaurant branch weekday status index", () => {
    const index = MenuItemSchedule.schema.indexes().find(
      ([fields]) =>
        fields.restaurantId === 1 &&
        fields.branchId === 1 &&
        fields.status === 1 &&
        fields.daysOfWeek === 1,
    );

    assert.ok(index);
  });

  it("should reference the Restaurant model", () => {
    assert.equal(
      MenuItemSchedule.schema.path("restaurantId").options.ref,
      "Restaurant",
    );
  });

  it("should reference the Branch model", () => {
    assert.equal(
      MenuItemSchedule.schema.path("branchId").options.ref,
      "Branch",
    );
  });

  it("should reference the MenuItem model", () => {
    assert.equal(
      MenuItemSchedule.schema.path("menuItemId").options.ref,
      "MenuItem",
    );
  });

  it("should make restaurantId immutable", () => {
    assert.equal(
      MenuItemSchedule.schema.path("restaurantId").options.immutable,
      true,
    );
  });

  it("should make branchId immutable", () => {
    assert.equal(
      MenuItemSchedule.schema.path("branchId").options.immutable,
      true,
    );
  });

  it("should make menuItemId immutable", () => {
    assert.equal(
      MenuItemSchedule.schema.path("menuItemId").options.immutable,
      true,
    );
  });

  it("should enable timestamps", () => {
    assert.equal(
      MenuItemSchedule.schema.options.timestamps,
      true,
    );
  });

  it("should disable the version key", () => {
    assert.equal(
      MenuItemSchedule.schema.options.versionKey,
      false,
    );
  });
});
