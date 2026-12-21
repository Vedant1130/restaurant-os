import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import Restaurant from "../src/modules/restaurants/restaurant.model.js";

describe("Restaurant Model", () => {
  const validData = {
    name: "Tisora Cafe",
    slug: "tisora-cafe",
    businessType: "cafe",
    createdBy: new mongoose.Types.ObjectId(),
  };

  it("should create a valid restaurant", async () => {
    const restaurant = new Restaurant(validData);
    await assert.doesNotReject(() => restaurant.validate());
  });

  it("should normalize slug to lowercase", () => {
    const restaurant = new Restaurant({
      ...validData,
      slug: "TISORA-CAFE",
    });

    assert.equal(restaurant.slug, "tisora-cafe");
  });

  it("should require restaurant name", async () => {
    const restaurant = new Restaurant({
      ...validData,
      name: "",
    });

    await assert.rejects(
      () => restaurant.validate(),
      mongoose.Error.ValidationError
    );
  });

  it("should require slug", async () => {
    const restaurant = new Restaurant({
      ...validData,
      slug: "",
    });

    await assert.rejects(
      () => restaurant.validate(),
      mongoose.Error.ValidationError
    );
  });

  it("should reject invalid business type", async () => {
    const restaurant = new Restaurant({
      ...validData,
      businessType: "invalid",
    });

    await assert.rejects(
      () => restaurant.validate(),
      mongoose.Error.ValidationError
    );
  });

  it("should default status to onboarding", () => {
    const restaurant = new Restaurant(validData);

    assert.equal(restaurant.status, "onboarding");
  });

  it("should require creator reference", async () => {
    const restaurant = new Restaurant({
      name: "Tisora Cafe",
      slug: "tisora-cafe",
      businessType: "cafe",
    });

    await assert.rejects(
      () => restaurant.validate(),
      mongoose.Error.ValidationError
    );
  });

  it("should define a unique slug index", () => {
    const indexes = Restaurant.schema.indexes();

    assert.ok(
      indexes.some(
        ([fields, options]) =>
          fields.slug === 1 && options.unique === true
      )
    );
  });
});
