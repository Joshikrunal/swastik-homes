const VisitAppointment = require("../models/VisitAppointment");
const Apartment = require("../models/Apartment");

exports.createPublicVisitAppointment = async (req, res) => {
  try {
    const { visitorName, visitorEmail, visitorPhone, apartment, preferredDate, message } = req.body;

    const apartmentData = await Apartment.findById(apartment);

    if (!apartmentData) {
      return res.status(404).json({ message: "Apartment not found" });
    }

    if (apartmentData.status !== "available") {
      return res.status(400).json({ message: "Only available apartments can be booked for visit" });
    }

    const visit = await VisitAppointment.create({
      visitorName,
      visitorEmail,
      visitorPhone,
      apartment,
      building: apartmentData.building,
      preferredDate,
      message,
    });

    const io = req.app.get("io");
    if (io) {
      io.emit("visit:new", {
        message: "New visitor appointment request",
        visit,
      });
    }

    res.status(201).json({
      message: "Visit appointment requested successfully",
      visit,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getVisitAppointments = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "buildingManager") {
      filter.building = req.user.assignedBuilding;
    }

    const visits = await VisitAppointment.find(filter)
      .populate("apartment", "title unitNumber status")
      .populate("building", "name city")
      .populate("respondedBy", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json(visits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateVisitAppointment = async (req, res) => {
  try {
    const visit = await VisitAppointment.findById(req.params.id);

    if (!visit) {
      return res.status(404).json({ message: "Visit appointment not found" });
    }

    if (
      req.user.role === "buildingManager" &&
      visit.building.toString() !== req.user.assignedBuilding?._id?.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    visit.status = req.body.status || visit.status;
    visit.respondedBy = req.user._id;

    await visit.save();

    res.status(200).json({
      message: "Visit appointment updated successfully",
      visit,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteVisitAppointment = async (req, res) => {
  try {
    const visit = await VisitAppointment.findById(req.params.id);

    if (!visit) {
      return res.status(404).json({ message: "Visit appointment not found" });
    }

    await visit.deleteOne();

    res.status(200).json({ message: "Visit appointment deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};