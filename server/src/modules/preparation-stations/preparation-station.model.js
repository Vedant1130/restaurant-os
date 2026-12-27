import mongoose from "mongoose";

const preparationStationSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "Restaurant reference is required"],
      immutable: true,
    },

    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: [true, "Branch reference is required"],
      immutable: true,
    },

    name: {
      type: String,
      required: [true, "Station name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    code: {
      type: String,
      required: [true, "Station code is required"],
      uppercase: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
      match: [
        /^[A-Z0-9_]+$/,
        "Station code must contain uppercase letters, numbers and underscores",
      ],
    },

    description: {
      type: String,
      trim: true,
      default: null,
      maxlength: 500,
    },

    departmentIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Department",
        },
      ],
      default: [],
      validate: {
        validator: (ids) =>
          ids.length === new Set(ids.map((id) => id.toString())).size,
        message: "Duplicate department IDs are not allowed",
      },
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

preparationStationSchema.index(
  { restaurantId: 1, branchId: 1, code: 1 },
  {
    unique: true,
    name: "unique_preparation_station_code_per_branch",
  },
);

preparationStationSchema.index(
  { restaurantId: 1, branchId: 1, status: 1, sortOrder: 1 },
  { name: "preparation_station_branch_status_sort" },
);

const PreparationStation = mongoose.model(
  "PreparationStation",
  preparationStationSchema,
);

export default PreparationStation;
