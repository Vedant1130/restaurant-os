import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Plan name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    code: {
      type: String,
      required: [true, "Plan code is required"],
      uppercase: true,
      trim: true,
      match: [
        /^[A-Z0-9_]+$/,
        "Plan code must contain uppercase letters, numbers and underscores",
      ],
    },

    description: {
      type: String,
      trim: true,
      default: null,
      maxlength: 500,
    },

    pricing: {
      monthly: {
        type: Number,
        required: true,
        min: 0,
      },
      yearly: {
        type: Number,
        required: true,
        min: 0,
      },
      currency: {
        type: String,
        uppercase: true,
        default: "INR",
        minlength: 3,
        maxlength: 3,
      },
    },

    features: {
      type: [
        {
          type: String,
          enum: [
            "pos",
            "qr_ordering",
            "kitchen_display",
            "online_payments",
            "analytics",
            "multi_branch",
            "staff_management",
            "customer_management",
          ],
        },
      ],
      default: [],
    },

    limits: {
      branches: {
        type: Number,
        default: 1,
        min: 1,
      },
      staff: {
        type: Number,
        default: 5,
        min: 1,
      },
      monthlyOrders: {
        type: Number,
        default: 1000,
        min: 0,
      },
      menuItems: {
        type: Number,
        default: 50,
        min: 1,
      },
    },

    trialDays: {
      type: Number,
      default: 0,
      min: 0,
      max: 365,
    },

    status: {
      type: String,
      enum: ["draft", "active", "archived"],
      default: "draft",
    },

    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

planSchema.index({ code: 1 }, { unique: true, name: "unique_plan_code" });

planSchema.index(
  { status: 1, sortOrder: 1 },
  { name: "plan_status_sort_order" },
);

const Plan = mongoose.model("Plan", planSchema);

export default Plan;
