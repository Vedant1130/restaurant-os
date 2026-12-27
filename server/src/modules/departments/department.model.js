import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "Restaurant reference is required"],
      immutable: true,
    },

    name: {
      type: String,
      required: [true, "Department name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    code: {
      type: String,
      required: [true, "Department code is required"],
      uppercase: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
      match: [
        /^[A-Z0-9_]+$/,
        "Department code must contain uppercase letters, numbers and underscores",
      ],
    },

    description: {
      type: String,
      trim: true,
      default: null,
      maxlength: 500,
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
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

departmentSchema.index(
  { restaurantId: 1, code: 1 },
  {
    unique: true,
    name: "unique_department_code_per_restaurant",
  },
);

departmentSchema.index(
  { restaurantId: 1, status: 1, sortOrder: 1 },
  { name: "department_restaurant_status_sort" },
);

const Department = mongoose.model("Department", departmentSchema);

export default Department;
