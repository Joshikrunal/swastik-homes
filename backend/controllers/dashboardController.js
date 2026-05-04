const User = require("../models/User");
const Building = require("../models/Building");
const Apartment = require("../models/Apartment");
const VisitAppointment = require("../models/VisitAppointment");
const Bill = require("../models/Bill");
const MaintenanceRequest = require("../models/MaintenanceRequest");

exports.getDashboard = async (req, res) => {
  try {
    const role = req.user.role;
    let data = {};

    if (role === "companyManager" || role === "owner") {
      data = {
        users: await User.countDocuments(),
        buildings: await Building.countDocuments(),
        apartments: await Apartment.countDocuments(),
        visits: await VisitAppointment.countDocuments(),
        bills: await Bill.countDocuments(),
        maintenance: await MaintenanceRequest.countDocuments(),
      };
    }

    if (role === "buildingManager") {
      const building = req.user.assignedBuilding?._id;

      data = {
        apartments: await Apartment.countDocuments({ building }),
        visits: await VisitAppointment.countDocuments({ building }),
        bills: await Bill.countDocuments({ building }),
        maintenance: await MaintenanceRequest.countDocuments({ building }),
      };
    }

    if (role === "tenant") {
      data = {
        bills: await Bill.countDocuments({ tenant: req.user._id }),
        unpaidBills: await Bill.countDocuments({
          tenant: req.user._id,
          status: "unpaid",
        }),
        maintenance: await MaintenanceRequest.countDocuments({
          tenant: req.user._id,
        }),
      };
    }

    if (role === "maintenanceStaff") {
      data = {
        assignedRequests: await MaintenanceRequest.countDocuments({
          assignedTo: req.user._id,
        }),
        completedRequests: await MaintenanceRequest.countDocuments({
          assignedTo: req.user._id,
          status: "completed",
        }),
      };
    }

    res.status(200).json({
      role,
      user: req.user,
      data,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};