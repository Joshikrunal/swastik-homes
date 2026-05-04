const Apartment = require("../models/Apartment");
const User = require("../models/User");

exports.createApartment = async (req, res) => {
  try {
    const data = req.body;

    if (
      req.user.role === "buildingManager" &&
      data.building !== req.user.assignedBuilding?._id?.toString()
    ) {
      return res.status(403).json({
        message: "You can only create apartments in your assigned building",
      });
    }

    const apartment = await Apartment.create(data);

    res.status(201).json({
      message: "Apartment created successfully",
      apartment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getApartments = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "buildingManager") {
      filter.building = req.user.assignedBuilding?._id;
    }

    if (req.user.role === "tenant") {
      filter.tenant = req.user._id;
    }

    const apartments = await Apartment.find(filter)
      .populate("building", "name city manager")
      .populate("tenant", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json(apartments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPublicAvailableApartments = async (req, res) => {
  try {
    const apartments = await Apartment.find({ status: "available" })
      .populate("building", "name city address")
      .sort({ createdAt: -1 });

    res.status(200).json(apartments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getApartmentById = async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id)
      .populate("building", "name city address manager")
      .populate("tenant", "name email role");

    if (!apartment) {
      return res.status(404).json({ message: "Apartment not found" });
    }

    if (
      req.user.role === "buildingManager" &&
      apartment.building._id.toString() !==
        req.user.assignedBuilding?._id?.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (
      req.user.role === "tenant" &&
      apartment.tenant?._id?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json(apartment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateApartment = async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id);

    if (!apartment) {
      return res.status(404).json({ message: "Apartment not found" });
    }

    if (
      req.user.role === "buildingManager" &&
      apartment.building.toString() !== req.user.assignedBuilding?._id?.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (req.body.tenant) {
      const tenant = await User.findById(req.body.tenant);

      if (!tenant || tenant.role !== "tenant") {
        return res.status(400).json({
          message: "Apartment can only be assigned to an existing tenant",
        });
      }

      req.body.status = "occupied";
    }

    if (req.body.status === "available") {
      req.body.tenant = null;
    }

    const updatedApartment = await Apartment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate("building", "name city")
      .populate("tenant", "name email role");

    res.status(200).json({
      message: "Apartment updated successfully",
      apartment: updatedApartment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteApartment = async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id);

    if (!apartment) {
      return res.status(404).json({ message: "Apartment not found" });
    }

    await apartment.deleteOne();

    res.status(200).json({
      message: "Apartment deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};