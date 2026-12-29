import mongoose from "mongoose";

const branchMenuPricingSchema = new mongoose.Schema(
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
      required: true,
      immutable: true,
    },

    menuItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MenuItem",
      required: true,
      immutable: true,
    },

    priceMinor: {
      type: Number,
      required: [true, "Branch menu item price is required"],
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Price must be a non-negative integer in minor currency units",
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

// One pricing record per menu item per branch.
branchMenuPricingSchema.index(
  { branchId: 1, menuItemId: 1 },
  {
    unique: true,
    name: "unique_branch_menu_item_pricing",
  },
);

// Efficient branch pricing lookup.
branchMenuPricingSchema.index(
  { restaurantId: 1, branchId: 1, status: 1 },
  { name: "restaurant_branch_pricing_status" },
);

// Efficient menu item pricing lookup across branches.
branchMenuPricingSchema.index(
  { restaurantId: 1, menuItemId: 1, status: 1 },
  { name: "restaurant_menu_item_branch_pricing_status" },
);

const BranchMenuPricing = mongoose.model(
  "BranchMenuPricing",
  branchMenuPricingSchema,
);

export default BranchMenuPricing;
