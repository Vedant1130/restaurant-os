import mongoose from "mongoose";

const menuItemAvailabilitySchema = new mongoose.Schema(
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

    status: {
      type: String,
      enum: ["available", "unavailable"],
      required: true,
    },

    reason: {
      type: String,
      trim: true,
      default: null,
      maxlength: 200,
    },

    unavailableUntil: {
      type: Date,
      default: null,
    },

    notes: {
      type: String,
      trim: true,
      default: null,
      maxlength: 500,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Expiry is meaningful only for unavailable items.
menuItemAvailabilitySchema.pre("validate", function () {
  if (this.status === "available" && this.unavailableUntil !== null) {
    this.invalidate(
      "unavailableUntil",
      "Available items cannot have an unavailability expiry",
    );
  }
});

// One availability override per menu item per branch.
menuItemAvailabilitySchema.index(
  { branchId: 1, menuItemId: 1 },
  {
    unique: true,
    name: "unique_branch_menu_item_availability",
  },
);

// Efficient branch availability lookup.
menuItemAvailabilitySchema.index(
  { restaurantId: 1, branchId: 1, status: 1 },
  { name: "restaurant_branch_availability_status" },
);

// Efficient menu item availability lookup.
menuItemAvailabilitySchema.index(
  { restaurantId: 1, menuItemId: 1, status: 1 },
  { name: "restaurant_menu_item_availability_status" },
);

const MenuItemAvailability = mongoose.model(
  "MenuItemAvailability",
  menuItemAvailabilitySchema,
);

export default MenuItemAvailability;
