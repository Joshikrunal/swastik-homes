const Booking = require("../models/Booking");
const Apartment = require("../models/Apartment");

// CREATE visit request
exports.createBooking = async (req, res) => {
  try {
    const { apartment, visitDate, message } = req.body;

    const apartmentExists = await Apartment.findById(apartment);

    if (!apartmentExists) {
      return res.status(404).json({ message: "Apartment not found" });
    }

    const booking = await Booking.create({
      user: req.user._id,
      apartment,
      visitDate,
      message,
      status: "pending",
    });

    const io = req.app.get("io");
    if (io) {
      io.emit("booking:new", {
        message: "New apartment visit request received",
        booking,
      });
    }

    res.status(201).json({
      message: "Visit request created successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET visit requests
exports.getBookings = async (req, res) => {
  try {
    let bookings = [];

    if (["companyManager", "buildingOwner"].includes(req.user.role)) {
      bookings = await Booking.find()
        .populate("user", "name email role")
        .populate({
          path: "apartment",
          select: "title city rent status building unitNumber",
          populate: { path: "building", select: "name city manager owner" },
        })
        .sort({ createdAt: -1 });
    } else if (req.user.role === "buildingManager") {
      const allBookings = await Booking.find()
        .populate("user", "name email role")
        .populate({
          path: "apartment",
          select: "title city rent status building unitNumber",
          populate: { path: "building", select: "name city manager owner" },
        })
        .sort({ createdAt: -1 });

      bookings = allBookings.filter(
        (b) =>
          b.apartment?.building?._id?.toString() ===
          req.user.assignedBuilding?.toString()
      );
    } else {
      bookings = await Booking.find({ user: req.user._id })
        .populate({
          path: "apartment",
          select: "title city rent status building unitNumber",
          populate: { path: "building", select: "name city" },
        })
        .sort({ createdAt: -1 });
    }

    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET single visit request
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("user", "name email role")
      .populate({
        path: "apartment",
        select: "title city rent status building unitNumber",
        populate: { path: "building", select: "name city manager owner" },
      });

    if (!booking) {
      return res.status(404).json({ message: "Visit request not found" });
    }

    const isOwnRequest =
      booking.user._id.toString() === req.user._id.toString();

    const isCompanyAccess = ["companyManager", "buildingOwner"].includes(
      req.user.role
    );

    const isAssignedBuildingManager =
      req.user.role === "buildingManager" &&
      booking.apartment?.building?._id?.toString() ===
        req.user.assignedBuilding?.toString();

    if (!isOwnRequest && !isCompanyAccess && !isAssignedBuildingManager) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE visit request
exports.updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate({
      path: "apartment",
      select: "building",
    });

    if (!booking) {
      return res.status(404).json({ message: "Visit request not found" });
    }

    const isCompanyManager = req.user.role === "companyManager";

    const isAssignedBuildingManager =
      req.user.role === "buildingManager" &&
      booking.apartment?.building?.toString() ===
        req.user.assignedBuilding?.toString();

    const isOwnRequest =
      booking.user.toString() === req.user._id.toString();

    if (!isCompanyManager && !isAssignedBuildingManager && !isOwnRequest) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (isOwnRequest && !["cancelled"].includes(req.body.status)) {
      delete req.body.status;
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate("user", "name email role")
      .populate("apartment", "title city rent status building unitNumber");

    res.status(200).json({
      message: "Visit request updated successfully",
      booking: updatedBooking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE visit request
exports.deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate({
      path: "apartment",
      select: "building",
    });

    if (!booking) {
      return res.status(404).json({ message: "Visit request not found" });
    }

    const isCompanyManager = req.user.role === "companyManager";

    const isAssignedBuildingManager =
      req.user.role === "buildingManager" &&
      booking.apartment?.building?.toString() ===
        req.user.assignedBuilding?.toString();

    const isOwnRequest =
      booking.user.toString() === req.user._id.toString();

    if (!isCompanyManager && !isAssignedBuildingManager && !isOwnRequest) {
      return res.status(403).json({ message: "Access denied" });
    }

    await booking.deleteOne();

    res.status(200).json({
      message: "Visit request deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};