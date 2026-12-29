import mongoose from "mongoose";

const menuItemModifierSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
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

    // null means inherit the Modifier Group setting.
    isRequiredOverride: {
      type: Boolean,
      default: null,
    },

    minSelectionsOverride: {
      type: Number,
      default: null,
      min: 0,
      validate: {
        validator: (value) => value === null || Number.isInteger(value),
        message: "Minimum selection override must be an integer",
      },
    },

    maxSelectionsOverride: {
      type: Number,
      default: null,
      min: 1,
      validate: {
        validator: (value) => value === null || Number.isInteger(value),
        message: "Maximum selection override must be an integer",
      },
    },

    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Sort order must be an integer",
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

// Validate selection overrides when both are provided.
menuItemModifierSchema.pre("validate", function () {
  if (
    this.minSelectionsOverride !== null &&
    this.maxSelectionsOverride !== null &&
    this.maxSelectionsOverride < this.minSelectionsOverride
  ) {
    this.invalidate(
      "maxSelectionsOverride",
      "Maximum selections cannot be less than minimum selections",
    );
  }
});

// Prevent the same modifier group from being mapped twice to one menu item.
menuItemModifierSchema.index(
  { menuItemId: 1, modifierGroupId: 1 },
  {
    unique: true,
    name: "unique_menu_item_modifier_group",
  },
);

// Efficient restaurant menu item modifier lookup.
menuItemModifierSchema.index(
  { restaurantId: 1, menuItemId: 1, status: 1, sortOrder: 1 },
  { name: "restaurant_menu_item_modifier_status_sort" },
);

// Efficient modifier group mapping lookup.
menuItemModifierSchema.index(
  { restaurantId: 1, modifierGroupId: 1, status: 1 },
  { name: "restaurant_modifier_group_mapping_status" },
);

const MenuItemModifier = mongoose.model(
  "MenuItemModifier",
  menuItemModifierSchema,
);

export default MenuItemModifier;
