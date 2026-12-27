import test, { describe } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import RestaurantSettings from "../src/modules/settings/restaurant-settings.model.js";

const restaurantId = new mongoose.Types.ObjectId();
const branchId = new mongoose.Types.ObjectId();

const validRestaurantSettings = () => ({
  restaurantId,
  scope: "restaurant",
  settings: {
    general: {
      currency: "INR",
      timezone: "Asia/Kolkata",
      locale: "en-IN",
    },
    tax: {
      enabled: true,
      gstin: "22AAAAA0000A1Z5",
      taxInclusivePricing: false,
      defaultGstRate: 5,
    },
    ordering: {
      dineIn: true,
      takeaway: true,
      delivery: false,
      qrOrdering: true,
      acceptOrders: true,
    },
    payments: {
      acceptedMethods: ["cash", "upi", "card"],
    },
  },
});

describe("Restaurant Settings Model", () => {
  test("should create valid restaurant settings", async () => {
    const settings = new RestaurantSettings(validRestaurantSettings());

    await assert.doesNotReject(settings.validate());
  });

  test("should require restaurantId", async () => {
    const settings = new RestaurantSettings({
      scope: "restaurant",
      settings: {},
    });

    await assert.rejects(settings.validate());
  });

  test("should require scope", async () => {
    const settings = new RestaurantSettings({
      restaurantId,
      settings: {},
    });

    await assert.rejects(settings.validate());
  });

  test("should reject an invalid scope", async () => {
    const settings = new RestaurantSettings({
      restaurantId,
      scope: "invalid",
      settings: {},
    });

    await assert.rejects(settings.validate());
  });

  test("should reject restaurant settings with branchId", async () => {
    const settings = new RestaurantSettings({
      restaurantId,
      scope: "restaurant",
      branchId,
      settings: {},
    });

    await assert.rejects(settings.validate());
  });

  test("should require branchId for branch settings", async () => {
    const settings = new RestaurantSettings({
      restaurantId,
      scope: "branch",
      settings: {},
    });

    await assert.rejects(settings.validate());
  });

  test("should create valid branch settings", async () => {
    const settings = new RestaurantSettings({
      restaurantId,
      branchId,
      scope: "branch",
      settings: {
        general: {
          currency: "INR",
        },
      },
    });

    await assert.doesNotReject(settings.validate());
  });

  test("should reject an invalid currency length", async () => {
    const settings = new RestaurantSettings({
      ...validRestaurantSettings(),
      settings: {
        general: {
          currency: "IN",
        },
      },
    });

    await assert.rejects(settings.validate());
  });

  test("should normalize currency to uppercase", async () => {
    const settings = new RestaurantSettings({
      ...validRestaurantSettings(),
      settings: {
        general: {
          currency: "inr",
        },
      },
    });

    await settings.validate();

    assert.equal(settings.settings.general.currency, "INR");
  });

  test("should reject an invalid GST rate", async () => {
    const settings = new RestaurantSettings({
      ...validRestaurantSettings(),
      settings: {
        tax: {
          defaultGstRate: 150,
        },
      },
    });

    await assert.rejects(settings.validate());
  });

  test("should reject an invalid GSTIN", async () => {
    const settings = new RestaurantSettings({
      ...validRestaurantSettings(),
      settings: {
        tax: {
          gstin: "INVALID",
        },
      },
    });

    await assert.rejects(settings.validate());
  });

  test("should reject an invalid payment method", async () => {
    const settings = new RestaurantSettings({
      ...validRestaurantSettings(),
      settings: {
        payments: {
          acceptedMethods: ["cash", "bitcoin"],
        },
      },
    });

    await assert.rejects(settings.validate());
  });

  test("should reject duplicate payment methods", async () => {
    const settings = new RestaurantSettings({
      ...validRestaurantSettings(),
      settings: {
        payments: {
          acceptedMethods: ["cash", "cash"],
        },
      },
    });

    await assert.rejects(settings.validate());
  });

  test("should reject negative preparation time", async () => {
    const settings = new RestaurantSettings({
      ...validRestaurantSettings(),
      settings: {
        operations: {
          preparationTimeMinutes: -5,
        },
      },
    });

    await assert.rejects(settings.validate());
  });

  test("should reject preparation time above 1440 minutes", async () => {
    const settings = new RestaurantSettings({
      ...validRestaurantSettings(),
      settings: {
        operations: {
          preparationTimeMinutes: 1500,
        },
      },
    });

    await assert.rejects(settings.validate());
  });

  test("should define unique restaurant settings index", () => {
    const indexes = RestaurantSettings.schema.indexes();

    const restaurantIndex = indexes.find(
      ([fields, options]) =>
        fields.restaurantId === 1 &&
        options.name === "unique_restaurant_settings",
    );

    assert.ok(restaurantIndex);
    assert.equal(restaurantIndex[1].unique, true);
  });

  test("should define unique branch settings index", () => {
    const indexes = RestaurantSettings.schema.indexes();

    const branchIndex = indexes.find(
      ([fields, options]) =>
        fields.restaurantId === 1 &&
        fields.branchId === 1 &&
        options.name === "unique_branch_settings",
    );

    assert.ok(branchIndex);
    assert.equal(branchIndex[1].unique, true);
  });
});
