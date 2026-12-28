import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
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
      required: [true, "Category name is required"],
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

// Restaurant-wide category uniqueness
categorySchema.index(
  { restaurantId: 1, name: 1 },
  {
    unique: true,
    partialFilterExpression: { branchId: null },
    name: "unique_restaurant_category_name",
  },
);

// Branch-specific category uniqueness
categorySchema.index(
  { restaurantId: 1, branchId: 1, name: 1 },
  {
    unique: true,
    partialFilterExpression: { branchId: { $type: "objectId" } },
    name: "unique_branch_category_name",
  },
);

// Category listing and sorting
categorySchema.index(
  { restaurantId: 1, branchId: 1, status: 1, sortOrder: 1 },
  { name: "restaurant_branch_category_status_sort" },
);

const Category = mongoose.model("Category", categorySchema);

export default Category;
