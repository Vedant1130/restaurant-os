import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import QRCode from "../src/modules/qr-codes/qr-code.model.js";

describe("QR Code Model", () => {
  const validData = () => ({
    restaurantId: new mongoose.Types.ObjectId(),
    branchId: new mongoose.Types.ObjectId(),
    createdBy: new mongoose.Types.ObjectId(),
    scopeType: "full_menu",
    tokenHash: "unique-secure-token-hash-123",
  });

  it("should create a valid QR code", () => {
    const qrCode = new QRCode(validData());

    assert.equal(qrCode.validateSync(), undefined);
  });

it("should require restaurantId", async () => {
  const data = validData();
  delete data.restaurantId;

  const qrCode = new QRCode(data);

  await assert.rejects(
    qrCode.validate(),
    (error) => Boolean(error.errors.restaurantId),
  );
});

  it("should require branchId", () => {
    const data = validData();
    delete data.branchId;

    const qrCode = new QRCode(data);

    assert.ok(qrCode.validateSync().errors.branchId);
  });

  it("should require createdBy", () => {
    const data = validData();
    delete data.createdBy;

    const qrCode = new QRCode(data);

    assert.ok(qrCode.validateSync().errors.createdBy);
  });

  it("should require scopeType", () => {
    const data = validData();
    delete data.scopeType;

    const qrCode = new QRCode(data);

    assert.ok(qrCode.validateSync().errors.scopeType);
  });

  it("should require tokenHash", () => {
    const data = validData();
    delete data.tokenHash;

    const qrCode = new QRCode(data);

    assert.ok(qrCode.validateSync().errors.tokenHash);
  });

  it("should accept full_menu scope", () => {
    const qrCode = new QRCode({
      ...validData(),
      scopeType: "full_menu",
    });

    assert.equal(qrCode.validateSync(), undefined);
  });

  it("should accept department scope", () => {
    const qrCode = new QRCode({
      ...validData(),
      scopeType: "department",
      departmentId: new mongoose.Types.ObjectId(),
    });

    assert.equal(qrCode.validateSync(), undefined);
  });

  it("should accept table scope", () => {
    const qrCode = new QRCode({
      ...validData(),
      scopeType: "table",
      tableId: new mongoose.Types.ObjectId(),
    });

    assert.equal(qrCode.validateSync(), undefined);
  });

  it("should accept counter scope", () => {
    const qrCode = new QRCode({
      ...validData(),
      scopeType: "counter",
    });

    assert.equal(qrCode.validateSync(), undefined);
  });

  it("should reject invalid scopeType", () => {
    const qrCode = new QRCode({
      ...validData(),
      scopeType: "invalid",
    });

    assert.ok(qrCode.validateSync().errors.scopeType);
  });

  it("should default status to active", () => {
    const qrCode = new QRCode(validData());

    assert.equal(qrCode.status, "active");
  });

  it("should accept inactive status", () => {
    const qrCode = new QRCode({
      ...validData(),
      status: "inactive",
    });

    assert.equal(qrCode.validateSync(), undefined);
  });

  it("should accept revoked status", () => {
    const qrCode = new QRCode({
      ...validData(),
      status: "revoked",
      revokedAt: new Date(),
    });

    assert.equal(qrCode.validateSync(), undefined);
  });

  it("should reject invalid status", () => {
    const qrCode = new QRCode({
      ...validData(),
      status: "deleted",
    });

    assert.ok(qrCode.validateSync().errors.status);
  });

  it("should default tableId to null", () => {
    const qrCode = new QRCode(validData());

    assert.equal(qrCode.tableId, null);
  });

  it("should default departmentId to null", () => {
    const qrCode = new QRCode(validData());

    assert.equal(qrCode.departmentId, null);
  });

  it("should default expiresAt to null", () => {
    const qrCode = new QRCode(validData());

    assert.equal(qrCode.expiresAt, null);
  });

  it("should default revokedAt to null", () => {
    const qrCode = new QRCode(validData());

    assert.equal(qrCode.revokedAt, null);
  });

  it("should accept an expiration date", () => {
    const expiration = new Date("2027-12-31T23:59:59.000Z");

    const qrCode = new QRCode({
      ...validData(),
      expiresAt: expiration,
    });

    assert.equal(qrCode.expiresAt.getTime(), expiration.getTime());
  });

  it("should define a unique tokenHash index", () => {
    const index = QRCode.schema
      .indexes()
      .find(([fields]) => fields.tokenHash === 1);

    assert.ok(index);
    assert.equal(index[1].unique, true);
  });

  it("should define the restaurant branch scope status index", () => {
    const index = QRCode.schema
      .indexes()
      .find(
        ([fields]) =>
          fields.restaurantId === 1 &&
          fields.branchId === 1 &&
          fields.scopeType === 1 &&
          fields.status === 1,
      );

    assert.ok(index);
  });

  it("should define the table status index", () => {
    const index = QRCode.schema
      .indexes()
      .find(([fields]) => fields.tableId === 1 && fields.status === 1);

    assert.ok(index);
  });

  it("should define the department status index", () => {
    const index = QRCode.schema
      .indexes()
      .find(([fields]) => fields.departmentId === 1 && fields.status === 1);

    assert.ok(index);
  });
});
