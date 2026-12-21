import { describe, it } from "node:test";
import assert from "node:assert/strict";
import Plan from "../src/modules/plans/plan.model.js";

const validPlanData = {
  name: "Starter Plan",
  code: "STARTER",
  pricing: {
    monthly: 99900,
    yearly: 999000,
    currency: "INR",
  },
};

describe("Plan Model", () => {
  it("should create a valid plan", async () => {
    const plan = new Plan(validPlanData);
    await assert.doesNotReject(plan.validate());
  });

  it("should require plan name", async () => {
    const plan = new Plan({
      ...validPlanData,
      name: undefined,
    });

    await assert.rejects(plan.validate(), (error) => {
      return Boolean(error.errors.name);
    });
  });

  it("should require plan code", async () => {
    const plan = new Plan({
      ...validPlanData,
      code: undefined,
    });

    await assert.rejects(plan.validate(), (error) => {
      return Boolean(error.errors.code);
    });
  });

  it("should normalize plan code to uppercase", () => {
    const plan = new Plan({
      ...validPlanData,
      code: "starter_basic",
    });

    assert.equal(plan.code, "STARTER_BASIC");
  });

  it("should require monthly and yearly pricing", async () => {
    const plan = new Plan({
      ...validPlanData,
      pricing: {},
    });

    await assert.rejects(plan.validate(), (error) => {
      return Boolean(
        error.errors["pricing.monthly"] && error.errors["pricing.yearly"],
      );
    });
  });

  it("should reject negative pricing", async () => {
    const plan = new Plan({
      ...validPlanData,
      pricing: {
        monthly: -100,
        yearly: 999000,
        currency: "INR",
      },
    });

    await assert.rejects(plan.validate(), (error) => {
      return Boolean(error.errors["pricing.monthly"]);
    });
  });

  it("should reject an invalid feature", async () => {
    const plan = new Plan({
      ...validPlanData,
      features: ["invalid_feature"],
    });

    await assert.rejects(plan.validate(), (error) => {
      return Boolean(error.errors["features.0"]);
    });
  });

  it("should apply default usage limits", () => {
    const plan = new Plan(validPlanData);

    assert.equal(plan.limits.branches, 1);
    assert.equal(plan.limits.staff, 5);
    assert.equal(plan.limits.monthlyOrders, 1000);
    assert.equal(plan.limits.menuItems, 50);
  });

  it("should default status to draft", () => {
    const plan = new Plan(validPlanData);

    assert.equal(plan.status, "draft");
  });

  it("should define a unique plan code index", () => {
    const indexes = Plan.schema.indexes();

    const uniqueCodeIndex = indexes.find(
      ([fields, options]) => fields.code === 1 && options.unique === true,
    );

    assert.ok(uniqueCodeIndex);
  });
});
