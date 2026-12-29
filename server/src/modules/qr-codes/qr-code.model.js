
import mongoose from "mongoose";

const TOKEN_HASH_REGEX = /^[a-f0-9]{64}$/;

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
      immutable: true,
    },

    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
      immutable: true,
    },

    type: {
      type: String,
      required: true,
      enum: ["full_menu", "department", "table", "counter"],
    },

    tokenHash: {
      type: String,
      required: true,
      immutable: true,
      lowercase: true,
      match: [
        TOKEN_HASH_REGEX,
        "Token hash must be a 64-character SHA-256 hexadecimal string",
      ],
    },

    label: {
      type: String,
      trim: true,
      default: null,
      maxlength: 100,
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
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Enforce QR type and reference requirements.
qrCodeSchema.pre("validate", function () {
  if (this.type === "department") {
    if (!this.departmentId) {
      this.invalidate(
        "departmentId",
        "Department QR codes require a departmentId",
      );
    }

    if (this.tableId) {
      this.invalidate(
        "tableId",
        "Department QR codes cannot have a tableId",
      );
    }
  }

  if (this.type === "table") {
    if (!this.tableId) {
      this.invalidate(
        "tableId",
        "Table QR codes require a tableId",
      );
    }

    if (this.departmentId) {
      this.invalidate(
        "departmentId",
        "Table QR codes cannot have a departmentId",
      );
    }
  }

  if (this.type === "full_menu" || this.type === "counter") {
    if (this.tableId) {
      this.invalidate(
        "tableId",
        `${this.type} QR codes cannot have a tableId`,
      );
    }

    if (this.departmentId) {
      this.invalidate(
        "departmentId",
        `${this.type} QR codes cannot have a departmentId`,
      );
    }
  }
});

// Every QR token hash must be globally unique.
qrCodeSchema.index(
  { tokenHash: 1 },
  {
    unique: true,
    name: "unique_qr_token_hash",
  },
);

// Efficient QR lookup by restaurant, branch and status.
qrCodeSchema.index(
  {
    restaurantId: 1,
    branchId: 1,
    status: 1,
  },
  {
    name: "restaurant_branch_qr_status",
  },
);

// Efficient table QR lookup.
qrCodeSchema.index(
  {
    restaurantId: 1,
    branchId: 1,
    tableId: 1,
    status: 1,
  },
  {
    name: "restaurant_branch_table_qr_status",
  },
);

// Efficient department QR lookup.
qrCodeSchema.index(
  {
    restaurantId: 1,
    branchId: 1,
    departmentId: 1,
    status: 1,
  },
  {
    name: "restaurant_branch_department_qr_status",
  },
);

const QRCode = mongoose.model("QRCode", qrCodeSchema);

export default QRCode;
