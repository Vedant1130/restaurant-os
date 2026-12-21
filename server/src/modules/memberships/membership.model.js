import mongoose from "mongoose";

const membershipSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
      immutable: true,
    },

    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "Restaurant reference is required"],
      immutable: true,
    },

    role: {
      type: String,
      enum: ["owner", "manager", "cashier", "kitchen_staff", "waiter"],
      required: [true, "Membership role is required"],
    },

    accessScope: {
      type: String,
      enum: ["all_branches", "selected_branches"],
      default: "all_branches",
      required: true,
    },

    branchIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Branch",
        },
      ],
      default: [],
      validate: {
        validator: function (branchIds) {
          const uniqueIds = new Set(branchIds.map((id) => id.toString()));

          if (uniqueIds.size !== branchIds.length) {
            return false;
          }

          if (this.accessScope === "selected_branches") {
            return branchIds.length > 0;
          }

          return branchIds.length === 0;
        },
        message:
          "Selected branch access requires unique branch IDs; all-branch access must have no branch IDs.",
      },
    },

    status: {
      type: String,
      enum: ["invited", "active", "suspended"],
      default: "invited",
    },

    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    invitedAt: {
      type: Date,
      default: Date.now,
    },

    acceptedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// A user can have only one membership per restaurant.
membershipSchema.index(
  { userId: 1, restaurantId: 1 },
  {
    unique: true,
    name: "unique_user_restaurant_membership",
  },
);

// Efficient membership lookup by restaurant and status.
membershipSchema.index(
  { restaurantId: 1, status: 1 },
  {
    name: "restaurant_membership_status",
  },
);

// Efficient branch-scoped membership lookup.
membershipSchema.index(
  { restaurantId: 1, branchIds: 1 },
  {
    name: "restaurant_branch_memberships",
  },
);

const Membership = mongoose.model("Membership", membershipSchema);

export default Membership;
