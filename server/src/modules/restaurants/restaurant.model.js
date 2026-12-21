
import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Restaurant name is required"],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: [true, "Restaurant slug is required"],
      lowercase: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must contain lowercase letters, numbers and hyphens",
      ],
    },

    legalName: {
      type: String,
      trim: true,
      default: null,
      maxlength: 200,
    },

    logo: {
      type: String,
      trim: true,
      default: null,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
      maxlength: 254,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },

    phone: {
      type: String,
      trim: true,
      default: null,
    },

    businessType: {
      type: String,
      enum: [
        "restaurant",
        "cafe",
        "bakery",
        "qsr",
        "cloud_kitchen",
        "food_truck",
        "other",
      ],
      required: [true, "Business type is required"],
    },

    status: {
      type: String,
      enum: ["onboarding", "active", "suspended", "closed"],
      default: "onboarding",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Creator is required"],
      immutable: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

restaurantSchema.index(
  { slug: 1 },
  { unique: true, name: "unique_restaurant_slug" }
);

const Restaurant = mongoose.model(
  "Restaurant",
  restaurantSchema
);

export default Restaurant;