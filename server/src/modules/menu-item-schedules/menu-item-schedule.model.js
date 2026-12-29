import mongoose from "mongoose";

const DAYS_OF_WEEK = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const menuItemScheduleSchema = new mongoose.Schema(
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

    menuItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MenuItem",
      required: true,
      immutable: true,
    },

    name: {
      type: String,
      required: [true, "Schedule name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    daysOfWeek: {
      type: [
        {
          type: String,
          enum: DAYS_OF_WEEK,
        },
      ],
      required: true,
      validate: [
        {
          validator: (days) => days.length > 0,
          message: "At least one day must be selected",
        },
        {
          validator: (days) => new Set(days).size === days.length,
          message: "Duplicate weekdays are not allowed",
        },
      ],
    },

    startTime: {
      type: String,
      required: true,
      match: [TIME_REGEX, "Start time must use HH:mm format"],
    },

    endTime: {
      type: String,
      required: true,
      match: [TIME_REGEX, "End time must use HH:mm format"],
    },

    endsNextDay: {
      type: Boolean,
      default: false,
    },

    validFrom: {
      type: Date,
      default: null,
    },

    validUntil: {
      type: Date,
      default: null,
      validate: {
        validator: function (validUntil) {
          if (!validUntil || !this.validFrom) {
            return true;
          }

          return validUntil >= this.validFrom;
        },
        message: "validUntil cannot be earlier than validFrom",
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

// Validate the relationship between startTime, endTime and endsNextDay.
menuItemScheduleSchema.pre("validate", function () {
  if (
    !TIME_REGEX.test(this.startTime || "") ||
    !TIME_REGEX.test(this.endTime || "")
  ) {
    return;
  }

  if (this.startTime === this.endTime) {
    this.invalidate("endTime", "Start time and end time cannot be identical");
    return;
  }

  const isOvernight = this.endTime < this.startTime;

  if (this.endsNextDay !== isOvernight) {
    this.invalidate(
      "endsNextDay",
      "endsNextDay must match the schedule time range",
    );
  }
});

// Efficient branch-specific menu item schedule lookup.
menuItemScheduleSchema.index(
  {
    restaurantId: 1,
    branchId: 1,
    menuItemId: 1,
    status: 1,
  },
  {
    name: "restaurant_branch_menu_item_schedule_status",
  },
);

// Efficient active schedule lookup by branch and weekday.
menuItemScheduleSchema.index(
  {
    restaurantId: 1,
    branchId: 1,
    status: 1,
    daysOfWeek: 1,
  },
  {
    name: "restaurant_branch_schedule_weekday_status",
  },
);

const MenuItemSchedule = mongoose.model(
  "MenuItemSchedule",
  menuItemScheduleSchema,
);

export default MenuItemSchedule;
