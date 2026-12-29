import mongoose from "mongoose";

const menuItemModifierPricingSchema = new mongoose.Schema(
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

    modifierGroupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ModifierGroup",
      required: true,
      immutable: true,
    },

    modifierOptionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      immutable: true,
    },

    priceAdjustmentMinor: {
      type: Number,
      required: true,
      validate: {
        validator: Number.isSafeInteger,
        message: "Price adjustment must be a safe integer",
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

// One price override per modifier option per branch/menu item/group.
menuItemModifierPricingSchema.index(
  {
    branchId: 1,
    menuItemId: 1,
    modifierGroupId: 1,
    modifierOptionId: 1,
  },
  {
    unique: true,
    name: "unique_branch_menu_item_modifier_option_pricing",
  },
);

// Efficient branch modifier pricing lookup.
menuItemModifierPricingSchema.index(
  {
    restaurantId: 1,
    branchId: 1,
    status: 1,
  },
  {
    name: "restaurant_branch_modifier_pricing_status",
  },
);

// Efficient menu item modifier pricing lookup.
menuItemModifierPricingSchema.index(
  {
    restaurantId: 1,
    menuItemId: 1,
    modifierGroupId: 1,
    status: 1,
  },
  {
    name: "restaurant_menu_item_modifier_pricing_status",
  },
);

const MenuItemModifierPricing = mongoose.model(
  "MenuItemModifierPricing",
  menuItemModifierPricingSchema,
);

export default MenuItemModifierPricing;
