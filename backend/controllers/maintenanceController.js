const MaintenanceRequest = require("../models/MaintenanceRequest");
const Apartment = require("../models/Apartment");

exports.createMaintenanceRequest = async (req, res) => {
  try {
    const { apartment, title, description, priority } = req.body;

    const apartmentData = await Apartment.findById(apartment);

    if (!apartmentData) {
      return res.status(404).json({ message: "Apartment not found" });
    }

    if (!apartmentData.tenant || apartmentData.tenant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only create request for your assigned apartment" });
    }

    const request = await MaintenanceRequest.create({
      tenant: req.user._id,
      apartment,
      building: apartmentData.building,
      title,
      description,
      priority,
    });

    res.status(201).json({
      message: "Maintenance request created successfully",
      request,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMaintenanceRequests = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "tenant") {
      filter.tenant = req.user._id;
    }

    if (req.user.role === "buildingManager") {
      filter.building = req.user.assignedBuilding;
    }

    if (req.user.role === "maintenanceStaff") {
      filter.assignedTo = req.user._id;
    }

    const requests = await MaintenanceRequest.find(filter)
      .populate("tenant", "name email")
      .populate("apartment", "title unitNumber")
      .populate("building", "name city")
      .populate("assignedTo", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateMaintenanceRequest = async (req, res) => {
  try {
    const request = await MaintenanceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: "Maintenance request not found" });
    }

    if (
      req.user.role === "buildingManager" &&
      request.building.toString() !== req.user.assignedBuilding?._id?.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (req.user.role === "maintenanceStaff") {
      if (!request.assignedTo || request.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "This request is not assigned to you" });
      }

      request.status = req.body.status || request.status;
      request.solutionNote = req.body.solutionNote || request.solutionNote;
    } else {
      Object.assign(request, req.body);
    }

    await request.save();

    const io = req.app.get("io");
    if (io) {
      io.emit("maintenance:updated", {
        message: "Maintenance request updated",
        request,
      });
    }

    res.status(200).json({
      message: "Maintenance request updated successfully",
      request,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteMaintenanceRequest = async (req, res) => {
  try {
    const request = await MaintenanceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: "Maintenance request not found" });
    }

    await request.deleteOne();

    res.status(200).json({ message: "Maintenance request deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};