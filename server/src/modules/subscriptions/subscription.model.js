import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
      immutable: true,
    },

    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      required: true,
    },

    // Snapshot of the selected plan at subscription time
    planSnapshot: {
      name: {
        type: String,
        required: true,
        trim: true,
      },
      code: {
        type: String,
        required: true,
        uppercase: true,
        trim: true,
      },
      amountInMinorUnits: {
        type: Number,
        required: true,
        min: 0,
      },
      currency: {
        type: String,
        required: true,
        uppercase: true,
        minlength: 3,
        maxlength: 3,
      },
    },

    billingCycle: {
      type: String,
      enum: ["monthly", "yearly"],
      required: true,
    },

    status: {
      type: String,
      enum: [
        "trialing",
        "active",
        "past_due",
        "paused",
        "cancelled",
        "expired",
      ],
      default: "trialing",
    },

    trialStart: {
      type: Date,
      default: null,
    },

    trialEnd: {
      type: Date,
      default: null,
    },

    currentPeriodStart: {
      type: Date,
      required: true,
    },

    currentPeriodEnd: {
      type: Date,
      required: true,
    },

    nextBillingAt: {
      type: Date,
      default: null,
    },

    cancelAtPeriodEnd: {
      type: Boolean,
      default: false,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },

    endedAt: {
      type: Date,
      default: null,
    },

    paymentProvider: {
      type: String,
      enum: ["razorpay", "manual"],
      default: "manual",
    },

    providerCustomerId: {
      type: String,
      default: null,
      trim: true,
    },

    providerSubscriptionId: {
      type: String,
      default: null,
      trim: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Efficient restaurant subscription lookup
subscriptionSchema.index(
  { restaurantId: 1, status: 1 },
  { name: "subscription_restaurant_status" },
);

// Efficient subscription renewal lookup
subscriptionSchema.index(
  { status: 1, nextBillingAt: 1 },
  { name: "subscription_renewal_lookup" },
);

// Prevent duplicate provider subscription references
subscriptionSchema.index(
  { paymentProvider: 1, providerSubscriptionId: 1 },
  {
    unique: true,
    name: "unique_provider_subscription",
    partialFilterExpression: {
      providerSubscriptionId: { $type: "string" },
    },
  },
);

// Validate subscription period
subscriptionSchema.pre("validate", function () {
  if (
    this.currentPeriodStart &&
    this.currentPeriodEnd &&
    this.currentPeriodEnd <= this.currentPeriodStart
  ) {
    this.invalidate(
      "currentPeriodEnd",
      "Current period end must be after current period start",
    );
  }

  if (this.trialStart && this.trialEnd && this.trialEnd <= this.trialStart) {
    this.invalidate("trialEnd", "Trial end must be after trial start");
  }

  if (this.status === "trialing" && (!this.trialStart || !this.trialEnd)) {
    this.invalidate(
      "trialEnd",
      "Trial start and end are required for trialing subscriptions",
    );
  }
});

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;
