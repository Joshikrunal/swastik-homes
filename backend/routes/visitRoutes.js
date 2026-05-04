const express = require("express");
const router = express.Router();

const {
  createPublicVisitAppointment,
  getVisitAppointments,
  updateVisitAppointment,
  deleteVisitAppointment,
} = require("../controllers/visitController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.post("/public", createPublicVisitAppointment);


router.get("/", protect, authorizeRoles("companyManager", "owner", "buildingManager"), getVisitAppointments);
router.put("/:id", protect, authorizeRoles("companyManager", "buildingManager"), updateVisitAppointment);
router.delete("/:id", protect, authorizeRoles("companyManager"), deleteVisitAppointment);

module.exports = router;