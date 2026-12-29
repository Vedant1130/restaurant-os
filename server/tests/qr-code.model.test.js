
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import QRCode from "../src/modules/qr-codes/qr-code.model.js";

describe("QR Code Model", () => {
  const validData = () => ({
    restaurantId: new mongoose.Types.ObjectId(),
    branchId: new mongoose.Types.ObjectId(),
    type: "full_menu",
    tokenHash: "a".repeat(64),
  });

  it("should create a valid full menu QR code", async () => {
    const qr = new QRCode(validData());
    await assert.doesNotReject(qr.validate());
  });

  it("should require restaurantId", () => {
    const data = validData();
    delete data.restaurantId;

    const qr = new QRCode(data);
    assert.ok(qr.validateSync().errors.restaurantId);
  });

  it("should require branchId", () => {
    const data = validData();
    delete data.branchId;

    const qr = new QRCode(data);
    assert.ok(qr.validateSync().errors.branchId);
  });

  it("should require QR type", () => {
    const data = validData();
    delete data.type;

    const qr = new QRCode(data);
    assert.ok(qr.validateSync().errors.type);
  });

  it("should require tokenHash", () => {
    const data = validData();
    delete data.tokenHash;

    const qr = new QRCode(data);
    assert.ok(qr.validateSync().errors.tokenHash);
  });

  it("should accept full_menu type", async () => {
    const qr = new QRCode({
      ...validData(),
      type: "full_menu",
    });

    await assert.doesNotReject(qr.validate());
  });

  it("should accept department type with departmentId", async () => {
    const qr = new QRCode({
      ...validData(),
      type: "department",
      departmentId: new mongoose.Types.ObjectId(),
    });

    await assert.doesNotReject(qr.validate());
  });

  it("should accept table type with tableId", async () => {
    const qr = new QRCode({
      ...validData(),
      type: "table",
      tableId: new mongoose.Types.ObjectId(),
    });

    await assert.doesNotReject(qr.validate());
  });

  it("should accept counter type", async () => {
    const qr = new QRCode({
      ...validData(),
      type: "counter",
    });

    await assert.doesNotReject(qr.validate());
  });

  it("should reject an invalid QR type", () => {
    const qr = new QRCode({
      ...validData(),
      type: "unknown",
    });

    assert.ok(qr.validateSync().errors.type);
  });

  it("should require departmentId for department QR", async () => {
    const qr = new QRCode({
      ...validData(),
      type: "department",
    });

    await assert.rejects(
      qr.validate(),
      (error) => Boolean(error.errors.departmentId),
    );
  });

  it("should reject tableId for department QR", async () => {
    const qr = new QRCode({
      ...validData(),
      type: "department",
      departmentId: new mongoose.Types.ObjectId(),
      tableId: new mongoose.Types.ObjectId(),
    });

    await assert.rejects(
      qr.validate(),
      (error) => Boolean(error.errors.tableId),
    );
  });

  it("should require tableId for table QR", async () => {
    const qr = new QRCode({
      ...validData(),
      type: "table",
    });

    await assert.rejects(
      qr.validate(),
      (error) => Boolean(error.errors.tableId),
    );
  });

  it("should reject departmentId for table QR", async () => {
    const qr = new QRCode({
      ...validData(),
      type: "table",
      tableId: new mongoose.Types.ObjectId(),
      departmentId: new mongoose.Types.ObjectId(),
    });

    await assert.rejects(
      qr.validate(),
      (error) => Boolean(error.errors.departmentId),
    );
  });

  it("should reject tableId for full menu QR", async () => {
    const qr = new QRCode({
      ...validData(),
      tableId: new mongoose.Types.ObjectId(),
    });

    await assert.rejects(
      qr.validate(),
      (error) => Boolean(error.errors.tableId),
    );
  });

  it("should reject departmentId for full menu QR", async () => {
    const qr = new QRCode({
      ...validData(),
      departmentId: new mongoose.Types.ObjectId(),
    });

    await assert.rejects(
      qr.validate(),
      (error) => Boolean(error.errors.departmentId),
    );
  });

  it("should reject tableId for counter QR", async () => {
    const qr = new QRCode({
      ...validData(),
      type: "counter",
      tableId: new mongoose.Types.ObjectId(),
    });

    await assert.rejects(
      qr.validate(),
      (error) => Boolean(error.errors.tableId),
    );
  });

  it("should reject departmentId for counter QR", async () => {
    const qr = new QRCode({
      ...validData(),
      type: "counter",
      departmentId: new mongoose.Types.ObjectId(),
    });

    await assert.rejects(
      qr.validate(),
      (error) => Boolean(error.errors.departmentId),
    );
  });

  it("should accept a valid 64-character SHA-256 hash", () => {
    const qr = new QRCode({
      ...validData(),
      tokenHash: "a".repeat(64),
    });

    assert.equal(qr.validateSync(), undefined);
  });

  it("should normalize tokenHash to lowercase", () => {
    const qr = new QRCode({
      ...validData(),
      tokenHash: "A".repeat(64),
    });

    assert.equal(qr.tokenHash, "a".repeat(64));
  });

  it("should reject tokenHash shorter than 64 characters", () => {
    const qr = new QRCode({
      ...validData(),
      tokenHash: "a".repeat(63),
    });

    assert.ok(qr.validateSync().errors.tokenHash);
  });

  it("should reject tokenHash longer than 64 characters", () => {
    const qr = new QRCode({
      ...validData(),
      tokenHash: "a".repeat(65),
    });

    assert.ok(qr.validateSync().errors.tokenHash);
  });

  it("should reject non-hexadecimal tokenHash", () => {
    const qr = new QRCode({
      ...validData(),
      tokenHash: "g".repeat(64),
    });

    assert.ok(qr.validateSync().errors.tokenHash);
  });

  it("should default tableId to null", () => {
    const qr = new QRCode(validData());
    assert.equal(qr.tableId, null);
  });

  it("should default departmentId to null", () => {
    const qr = new QRCode(validData());
    assert.equal(qr.departmentId, null);
  });

  it("should default label to null", () => {
    const qr = new QRCode(validData());
    assert.equal(qr.label, null);
  });

  it("should trim the label", () => {
    const qr = new QRCode({
      ...validData(),
      label: "  Main Entrance  ",
    });

    assert.equal(qr.label, "Main Entrance");
  });

  it("should reject labels longer than 100 characters", () => {
    const qr = new QRCode({
      ...validData(),
      label: "A".repeat(101),
    });

    assert.ok(qr.validateSync().errors.label);
  });

  it("should default expiresAt to null", () => {
    const qr = new QRCode(validData());
    assert.equal(qr.expiresAt, null);
  });

  it("should accept a valid expiration date", () => {
    const qr = new QRCode({
      ...validData(),
      expiresAt: new Date("2027-12-31T23:59:59.000Z"),
    });

    assert.equal(qr.validateSync(), undefined);
  });

  it("should reject an invalid expiration date", () => {
    const qr = new QRCode({
      ...validData(),
      expiresAt: "not-a-date",
    });

    assert.ok(qr.validateSync().errors.expiresAt);
  });

  it("should default status to active", () => {
    const qr = new QRCode(validData());
    assert.equal(qr.status, "active");
  });

  it("should accept inactive status", () => {
    const qr = new QRCode({
      ...validData(),
      status: "inactive",
    });

    assert.equal(qr.validateSync(), undefined);
  });

  it("should accept revoked status", () => {
    const qr = new QRCode({
      ...validData(),
      status: "revoked",
    });

    assert.equal(qr.validateSync(), undefined);
  });

  it("should reject invalid status", () => {
    const qr = new QRCode({
      ...validData(),
      status: "deleted",
    });

    assert.ok(qr.validateSync().errors.status);
  });

  it("should define the unique token hash index", () => {
    const index = QRCode.schema.indexes().find(
      ([fields, options]) =>
        fields.tokenHash === 1 &&
        options.unique === true,
    );

    assert.ok(index);
  });

  it("should define the restaurant branch status index", () => {
    const index = QRCode.schema.indexes().find(
      ([fields]) =>
        fields.restaurantId === 1 &&
        fields.branchId === 1 &&
        fields.status === 1,
    );

    assert.ok(index);
  });

  it("should define the table QR lookup index", () => {
    const index = QRCode.schema.indexes().find(
      ([fields]) =>
        fields.restaurantId === 1 &&
        fields.branchId === 1 &&
        fields.tableId === 1 &&
        fields.status === 1,
    );

    assert.ok(index);
  });

  it("should define the department QR lookup index", () => {
    const index = QRCode.schema.indexes().find(
      ([fields]) =>
        fields.restaurantId === 1 &&
        fields.branchId === 1 &&
        fields.departmentId === 1 &&
        fields.status === 1,
    );

    assert.ok(index);
  });

  it("should reference the Restaurant model", () => {
    assert.equal(
      QRCode.schema.path("restaurantId").options.ref,
      "Restaurant",
    );
  });

  it("should reference the Branch model", () => {
    assert.equal(
      QRCode.schema.path("branchId").options.ref,
      "Branch",
    );
  });

  it("should reference the Table model", () => {
    assert.equal(
      QRCode.schema.path("tableId").options.ref,
      "Table",
    );
  });

  it("should reference the Department model", () => {
    assert.equal(
      QRCode.schema.path("departmentId").options.ref,
      "Department",
    );
  });

  it("should make restaurantId immutable", () => {
    assert.equal(
      QRCode.schema.path("restaurantId").options.immutable,
      true,
    );
  });

  it("should make branchId immutable", () => {
    assert.equal(
      QRCode.schema.path("branchId").options.immutable,
      true,
    );
  });

  it("should make tableId immutable", () => {
    assert.equal(
      QRCode.schema.path("tableId").options.immutable,
      true,
    );
  });

  it("should make departmentId immutable", () => {
    assert.equal(
      QRCode.schema.path("departmentId").options.immutable,
      true,
    );
  });

  it("should make tokenHash immutable", () => {
    assert.equal(
      QRCode.schema.path("tokenHash").options.immutable,
      true,
    );
  });

  it("should enable timestamps", () => {
    assert.equal(QRCode.schema.options.timestamps, true);
  });

  it("should disable the version key", () => {
    assert.equal(QRCode.schema.options.versionKey, false);
  });
});
