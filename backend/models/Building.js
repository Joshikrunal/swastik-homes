const mongoose = require("mongoose");

const buildingSchema = new mongoose.Schema(
  {
    name: String,
    address: String,
    city: String,

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // ✅ NEW FIELDS
    numberOfFloors: {
      type: Number,
      required: true,
    },

    totalApartments: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "inactive", "maintenance"],
      default: "active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Building", buildingSchema);