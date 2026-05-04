const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: [
        "owner",
        "companyManager",
        "buildingManager",
        "tenant",
        "maintenanceStaff",
      ],
      required: true,
    },

    phone: {
      type: String,
      default: "",
    },

    assignedBuilding: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Building",
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);