const mongoose = require("mongoose");

const visitAppointmentSchema = new mongoose.Schema(
  {
    visitorName: {
      type: String,
      required: true,
    },

    visitorEmail: {
      type: String,
      required: true,
    },

    visitorPhone: {
      type: String,
      required: true,
    },

    apartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Apartment",
      required: true,
    },

    building: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Building",
      required: true,
    },

    preferredDate: {
      type: Date,
      required: true,
    },

    message: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },

    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("VisitAppointment", visitAppointmentSchema);