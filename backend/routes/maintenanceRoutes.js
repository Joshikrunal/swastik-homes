const express = require("express");
const router = express.Router();

const {
  createMaintenanceRequest,
  getMaintenanceRequests,
  updateMaintenanceRequest,
  deleteMaintenanceRequest,
} = require("../controllers/maintenanceController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.post("/", protect, authorizeRoles("tenant"), createMaintenanceRequest);
router.get("/", protect, authorizeRoles("companyManager", "owner", "buildingManager", "tenant", "maintenanceStaff"), getMaintenanceRequests);
router.put("/:id", protect, authorizeRoles("companyManager", "buildingManager", "maintenanceStaff"), updateMaintenanceRequest);
router.delete("/:id", protect, authorizeRoles("companyManager", "buildingManager"), deleteMaintenanceRequest);

module.exports = router;