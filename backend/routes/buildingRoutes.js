const express = require("express");
const router = express.Router();

const {
  createBuilding,
  getBuildings,
  getBuildingById,
  updateBuilding,
  deleteBuilding,
} = require("../controllers/buildingController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.get("/", protect, authorizeRoles("companyManager", "owner", "buildingManager"), getBuildings);
router.get("/:id", protect, authorizeRoles("companyManager", "owner", "buildingManager"), getBuildingById);
router.post("/", protect, authorizeRoles("companyManager"), createBuilding);
router.put("/:id", protect, authorizeRoles("companyManager"), updateBuilding);
router.delete("/:id", protect, authorizeRoles("companyManager"), deleteBuilding);

module.exports = router;