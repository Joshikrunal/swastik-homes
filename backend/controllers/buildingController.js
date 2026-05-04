const Building = require("../models/Building");
const User = require("../models/User");

exports.createBuilding = async (req, res) => {
  try {
    const { name, address, city, owner, manager, status } = req.body;

    const managerUser = await User.findById(manager);

    if (!managerUser || managerUser.role !== "buildingManager") {
      return res.status(400).json({ message: "Manager must be an existing building manager" });
    }

    if (!req.body.numberOfFloors || !req.body.totalApartments) {
  return res.status(400).json({
    message: "Floors and total apartments are required",
  });
}

    const building = await Building.create({
      name,
      address,
      city,
      owner,
      manager,
      status,
    });

    managerUser.assignedBuilding = building._id;
    await managerUser.save();

    res.status(201).json({
      message: "Building created and manager assigned successfully",
      building,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getBuildings = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "buildingManager") {
      filter._id = req.user.assignedBuilding;
    }

    const buildings = await Building.find(filter)
      .populate("owner", "name email role")
      .populate("manager", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json(buildings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getBuildingById = async (req, res) => {
  try {
    const building = await Building.findById(req.params.id)
      .populate("owner", "name email role")
      .populate("manager", "name email role");

    if (!building) {
      return res.status(404).json({ message: "Building not found" });
    }

    if (
      req.user.role === "buildingManager" &&
      building._id.toString() !== req.user.assignedBuilding?._id?.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json(building);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateBuilding = async (req, res) => {
  try {
    const building = await Building.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!building) {
      return res.status(404).json({ message: "Building not found" });
    }

    if (req.body.manager) {
      await User.findByIdAndUpdate(req.body.manager, {
        assignedBuilding: building._id,
      });
    }

    res.status(200).json({
      message: "Building updated successfully",
      building,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteBuilding = async (req, res) => {
  try {
    const building = await Building.findById(req.params.id);

    if (!building) {
      return res.status(404).json({ message: "Building not found" });
    }

    await building.deleteOne();

    res.status(200).json({ message: "Building deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};