import mongoose from "mongoose";

const tableSchema = new mongoose.Schema(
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

    tableNumber: {
      type: String,
      required: [true, "Table number is required"],
      trim: true,
      uppercase: true,
      minlength: 1,
      maxlength: 30,
    },

    name: {
      type: String,
      trim: true,
      default: null,
      maxlength: 100,
    },

    capacity: {
      type: Number,
      required: [true, "Table capacity is required"],
      min: 1,
      max: 100,
      validate: {
        validator: Number.isInteger,
        message: "Table capacity must be an integer",
      },
    },

    area: {
      type: String,
      trim: true,
      default: null,
      maxlength: 100,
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

    notes: {
      type: String,
      trim: true,
      default: null,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

tableSchema.index(
  { branchId: 1, tableNumber: 1 },
  {
    unique: true,
    name: "unique_table_number_per_branch",
  },
);

tableSchema.index(
  { restaurantId: 1, branchId: 1, status: 1, sortOrder: 1 },
  { name: "restaurant_branch_table_status_sort" },
);

const Table = mongoose.model("Table", tableSchema);

export default Table;
