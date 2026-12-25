import test, { describe } from "node:test";
import assert from "node:assert/strict";

import mongoose from "mongoose";
import Subscription from "../src/modules/subscriptions/subscription.model.js";

const validSubscription = () => ({
  restaurantId: new mongoose.Types.ObjectId(),
  planId: new mongoose.Types.ObjectId(),

  planSnapshot: {
    name: "Professional",
    code: "PRO",
    amountInMinorUnits: 99900,
    currency: "INR",
  },

  billingCycle: "monthly",
  status: "active",

  currentPeriodStart: new Date("2026-12-01"),
  currentPeriodEnd: new Date("2027-01-01"),
});

describe("Subscription Model", () => {
  test("should create a valid subscription", async () => {
    const subscription = new Subscription(validSubscription());

    await subscription.validate();

    assert.equal(subscription.billingCycle, "monthly");
    assert.equal(subscription.status, "active");
    assert.equal(subscription.planSnapshot.name, "Professional");
  });

  test("should require restaurantId", async () => {
    const data = validSubscription();
    delete data.restaurantId;

    const subscription = new Subscription(data);

    await assert.rejects(subscription.validate(), (error) => {
      assert.ok(error.errors.restaurantId);
      return true;
    });
  });

  test("should require planId", async () => {
    const data = validSubscription();
    delete data.planId;

    const subscription = new Subscription(data);

    await assert.rejects(subscription.validate(), (error) => {
      assert.ok(error.errors.planId);
      return true;
    });
  });

  test("should require plan snapshot details", async () => {
    const data = validSubscription();
    delete data.planSnapshot.name;

    const subscription = new Subscription(data);

    await assert.rejects(subscription.validate(), (error) => {
      assert.ok(error.errors["planSnapshot.name"]);
      return true;
    });
  });

  test("should accept monthly billing cycle", async () => {
    const subscription = new Subscription({
      ...validSubscription(),
      billingCycle: "monthly",
    });

    await subscription.validate();

    assert.equal(subscription.billingCycle, "monthly");
  });

  test("should accept yearly billing cycle", async () => {
    const subscription = new Subscription({
      ...validSubscription(),
      billingCycle: "yearly",
    });

    await subscription.validate();

    assert.equal(subscription.billingCycle, "yearly");
  });

  test("should reject an invalid billing cycle", async () => {
    const subscription = new Subscription({
      ...validSubscription(),
      billingCycle: "weekly",
    });

    await assert.rejects(subscription.validate(), (error) => {
      assert.ok(error.errors.billingCycle);
      return true;
    });
  });

  test("should reject an invalid subscription status", async () => {
    const subscription = new Subscription({
      ...validSubscription(),
      status: "unknown",
    });

    await assert.rejects(subscription.validate(), (error) => {
      assert.ok(error.errors.status);
      return true;
    });
  });

  test("should default status to trialing", () => {
    const subscription = new Subscription({
      ...validSubscription(),
      status: undefined,
      trialStart: new Date("2026-12-01"),
      trialEnd: new Date("2026-12-08"),
    });

    assert.equal(subscription.status, "trialing");
  });

  test("should reject negative subscription amount", async () => {
    const subscription = new Subscription({
      ...validSubscription(),
      planSnapshot: {
        ...validSubscription().planSnapshot,
        amountInMinorUnits: -100,
      },
    });

    await assert.rejects(subscription.validate(), (error) => {
      assert.ok(error.errors["planSnapshot.amountInMinorUnits"]);
      return true;
    });
  });

  test("should reject invalid currency length", async () => {
    const subscription = new Subscription({
      ...validSubscription(),
      planSnapshot: {
        ...validSubscription().planSnapshot,
        currency: "IN",
      },
    });

    await assert.rejects(subscription.validate(), (error) => {
      assert.ok(error.errors["planSnapshot.currency"]);
      return true;
    });
  });

  test("should reject an invalid subscription period", async () => {
    const subscription = new Subscription({
      ...validSubscription(),
      currentPeriodStart: new Date("2027-01-01"),
      currentPeriodEnd: new Date("2026-12-01"),
    });

    await assert.rejects(subscription.validate(), (error) => {
      assert.ok(error.errors.currentPeriodEnd);
      return true;
    });
  });

  test("should reject an invalid trial period", async () => {
    const subscription = new Subscription({
      ...validSubscription(),
      status: "trialing",
      trialStart: new Date("2026-12-10"),
      trialEnd: new Date("2026-12-01"),
    });

    await assert.rejects(subscription.validate(), (error) => {
      assert.ok(error.errors.trialEnd);
      return true;
    });
  });

  test("should require trial dates for trialing subscriptions", async () => {
    const subscription = new Subscription({
      ...validSubscription(),
      status: "trialing",
    });

    await assert.rejects(subscription.validate(), (error) => {
      assert.ok(error.errors.trialEnd);
      return true;
    });
  });

  test("should default cancelAtPeriodEnd to false", () => {
    const subscription = new Subscription(validSubscription());

    assert.equal(subscription.cancelAtPeriodEnd, false);
  });

  test("should default payment provider to manual", () => {
    const subscription = new Subscription(validSubscription());

    assert.equal(subscription.paymentProvider, "manual");
  });

  test("should reject an invalid payment provider", async () => {
    const subscription = new Subscription({
      ...validSubscription(),
      paymentProvider: "unknown",
    });

    await assert.rejects(subscription.validate(), (error) => {
      assert.ok(error.errors.paymentProvider);
      return true;
    });
  });

  test("should define subscription indexes", () => {
    const indexes = Subscription.schema.indexes();

    const indexNames = indexes.map(([fields, options]) => options.name);

    assert.ok(indexNames.includes("subscription_restaurant_status"));
    assert.ok(indexNames.includes("subscription_renewal_lookup"));
    assert.ok(indexNames.includes("unique_provider_subscription"));
  });
});
