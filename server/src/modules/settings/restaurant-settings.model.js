import mongoose from "mongoose";

// General preferences
const generalSettingsSchema = new mongoose.Schema(
  {
    currency: {
      type: String,
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 3,
    },

    timezone: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    locale: {
      type: String,
      trim: true,
      maxlength: 20,
    },
  },
  { _id: false },
);

// Tax configuration
const taxSettingsSchema = new mongoose.Schema(
  {
    enabled: {
      type: Boolean,
    },

    gstin: {
      type: String,
      uppercase: true,
      trim: true,
      match: /^[0-9A-Z]{15}$/,
    },

    taxInclusivePricing: {
      type: Boolean,
    },

    defaultGstRate: {
      type: Number,
      min: 0,
      max: 100,
    },
  },
  { _id: false },
);

// Ordering preferences
const orderingSettingsSchema = new mongoose.Schema(
  {
    dineIn: Boolean,
    takeaway: Boolean,
    delivery: Boolean,
    qrOrdering: Boolean,
    acceptOrders: Boolean,
  },
  { _id: false },
);

// Payment preferences
const paymentSettingsSchema = new mongoose.Schema(
  {
    acceptedMethods: {
      type: [
        {
          type: String,
          enum: ["cash", "upi", "card", "online"],
        },
      ],
      default: undefined,
      validate: {
        validator: (methods) =>
          !methods || new Set(methods).size === methods.length,
        message: "Duplicate payment methods are not allowed",
      },
    },
  },
  { _id: false },
);

// Receipt configuration
const receiptSettingsSchema = new mongoose.Schema(
  {
    showLogo: Boolean,

    businessName: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    footerMessage: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { _id: false },
);

// Operational preferences
const operationsSettingsSchema = new mongoose.Schema(
  {
    autoAcceptOrders: Boolean,

    orderPrefix: {
      type: String,
      uppercase: true,
      trim: true,
      maxlength: 10,
    },

    preparationTimeMinutes: {
      type: Number,
      min: 0,
      max: 1440,
    },
  },
  { _id: false },
);

// Complete settings configuration
const settingsSchema = new mongoose.Schema(
  {
    general: {
      type: generalSettingsSchema,
    },

    tax: {
      type: taxSettingsSchema,
    },

    ordering: {
      type: orderingSettingsSchema,
    },

    payments: {
      type: paymentSettingsSchema,
    },

    receipts: {
      type: receiptSettingsSchema,
    },

    operations: {
      type: operationsSettingsSchema,
    },
  },
  { _id: false },
);

// Restaurant Settings Model
const restaurantSettingsSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
      immutable: true,
    },

    scope: {
      type: String,
      enum: ["restaurant", "branch"],
      required: true,
      immutable: true,
    },

    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      default: null,
      immutable: true,
    },

    settings: {
      type: settingsSchema,
      required: true,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Validate restaurant and branch settings relationship
restaurantSettingsSchema.pre("validate", function () {
  if (this.scope === "restaurant" && this.branchId) {
    this.invalidate(
      "branchId",
      "Restaurant-level settings cannot have a branchId",
    );
  }

  if (this.scope === "branch" && !this.branchId) {
    this.invalidate("branchId", "Branch-level settings require a branchId");
  }
});

// One restaurant-wide settings document per restaurant
restaurantSettingsSchema.index(
  { restaurantId: 1 },
  {
    unique: true,
    name: "unique_restaurant_settings",
    partialFilterExpression: {
      scope: "restaurant",
    },
  },
);

// One settings override per branch
restaurantSettingsSchema.index(
  { restaurantId: 1, branchId: 1 },
  {
    unique: true,
    name: "unique_branch_settings",
    partialFilterExpression: {
      scope: "branch",
    },
  },
);

const RestaurantSettings = mongoose.model(
  "RestaurantSettings",
  restaurantSettingsSchema,
);

export default RestaurantSettings;
