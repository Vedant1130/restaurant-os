import mongoose from "mongoose";

const qrCodeSchema = new mongoose.Schema(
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

    tableId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Table",
      default: null,
    },

    scopeType: {
      type: String,
      enum: ["full_menu", "department", "table", "counter"],
      required: true,
    },

    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
    },

    tokenHash: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      select: false,
    },

    status: {
      type: String,
      enum: ["active", "inactive", "revoked"],
      default: "active",
    },

    expiresAt: {
      type: Date,
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

qrCodeSchema.index(
  { restaurantId: 1, branchId: 1, scopeType: 1, status: 1 },
  { name: "restaurant_branch_qr_scope_status" },
);

qrCodeSchema.index({ tableId: 1, status: 1 }, { name: "table_qr_status" });

qrCodeSchema.index(
  { departmentId: 1, status: 1 },
  { name: "department_qr_status" },
);

const QRCode = mongoose.model("QRCode", qrCodeSchema);

export default QRCode;
