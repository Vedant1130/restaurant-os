import mongoose from "mongoose";

const modifierOptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Modifier option name is required"],
      trim: true,
      minlength: 1,
      maxlength: 100,
    },

    priceAdjustmentMinor: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Price adjustment must be an integer",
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

const modifierGroupSchema = new mongoose.Schema(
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

    name: {
      type: String,
      required: [true, "Modifier group name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      default: null,
      maxlength: 500,
    },

    selectionType: {
      type: String,
      enum: ["single", "multiple"],
      default: "single",
      required: true,
    },

    isRequired: {
      type: Boolean,
      default: false,
    },

    minSelections: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Minimum selections must be an integer",
      },
    },

    maxSelections: {
      type: Number,
      default: 1,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Maximum selections must be an integer",
      },
    },

    options: {
      type: [modifierOptionSchema],
      default: [],
      validate: [
        {
          validator: (options) => options.length >= 1,
          message: "A modifier group must have at least one option",
        },
        {
          validator: (options) => options.length <= 100,
          message: "A modifier group cannot have more than 100 options",
        },
        {
          validator: (options) => {
            const names = options.map((option) =>
              option.name.trim().toLowerCase(),
            );

            return new Set(names).size === names.length;
          },
          message: "Duplicate modifier option names are not allowed",
        },
      ],
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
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
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Validate selection rules together.
modifierGroupSchema.pre("validate", function () {
  if (this.isRequired && this.minSelections < 1) {
    this.invalidate(
      "minSelections",
      "Required modifier groups must have at least one minimum selection",
    );
  }

  if (this.maxSelections < this.minSelections) {
    this.invalidate(
      "maxSelections",
      "Maximum selections cannot be less than minimum selections",
    );
  }

  if (this.selectionType === "single" && this.maxSelections > 1) {
    this.invalidate(
      "maxSelections",
      "Single selection groups cannot allow more than one selection",
    );
  }

  if (this.maxSelections > this.options.length) {
    this.invalidate(
      "maxSelections",
      "Maximum selections cannot exceed the number of available options",
    );
  }
});

// Restaurant and branch modifier group listing.
modifierGroupSchema.index(
  { restaurantId: 1, branchId: 1, status: 1, sortOrder: 1 },
  { name: "restaurant_branch_modifier_group_status_sort" },
);

// Modifier group lookup by name.
modifierGroupSchema.index(
  { restaurantId: 1, name: 1 },
  { name: "restaurant_modifier_group_name" },
);

const ModifierGroup = mongoose.model("ModifierGroup", modifierGroupSchema);

export default ModifierGroup;
