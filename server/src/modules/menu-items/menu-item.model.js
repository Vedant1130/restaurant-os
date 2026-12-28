import mongoose from "mongoose";

const variantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Variant name is required"],
      trim: true,
      minlength: 1,
      maxlength: 100,
    },

    priceAdjustmentMinor: {
      type: Number,
      default: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Variant price adjustment must be an integer",
      },
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    _id: true,
  },
);

const menuItemSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
      immutable: true,
    },

    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      default: null,
      immutable: true,
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    departmentIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Department",
        },
      ],
      default: [],
      validate: [
        {
          validator: (ids) => ids.length <= 20,
          message: "A menu item cannot have more than 20 departments",
        },
        {
          validator: (ids) =>
            new Set(ids.map((id) => id.toString())).size === ids.length,
          message: "Duplicate department IDs are not allowed",
        },
      ],
    },

    name: {
      type: String,
      required: [true, "Menu item name is required"],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      default: null,
      maxlength: 1000,
    },

    imageAssetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    basePriceMinor: {
      type: Number,
      required: [true, "Base price is required"],
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Base price must be an integer in minor currency units",
      },
    },

    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 3,
      match: /^[A-Z]{3}$/,
      default: "INR",
    },

    variants: {
      type: [variantSchema],
      default: [],
      validate: {
        validator: (variants) => variants.length <= 50,
        message: "A menu item cannot have more than 50 variants",
      },
    },

    modifierGroupIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "ModifierGroup",
        },
      ],
      default: [],
      validate: {
        validator: (ids) =>
          new Set(ids.map((id) => id.toString())).size === ids.length,
        message: "Duplicate modifier group IDs are not allowed",
      },
    },

    availability: {
      isAvailable: {
        type: Boolean,
        default: true,
      },

      availableFrom: {
        type: Date,
        default: null,
      },

      availableUntil: {
        type: Date,
        default: null,
      },
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

menuItemSchema.index(
  { restaurantId: 1, branchId: 1, categoryId: 1, status: 1 },
  { name: "restaurant_branch_category_status" },
);

menuItemSchema.index(
  { restaurantId: 1, branchId: 1, departmentIds: 1, status: 1 },
  { name: "restaurant_branch_department_status" },
);

menuItemSchema.index(
  { restaurantId: 1, name: 1 },
  { name: "restaurant_menu_item_name" },
);

const MenuItem = mongoose.model("MenuItem", menuItemSchema);

export default MenuItem;
