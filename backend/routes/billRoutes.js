const express = require("express");
const router = express.Router();

const {
  createBill,
  getBills,
  payBill,
  updateBill,
  deleteBill,
} = require("../controllers/billController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.post("/", protect, authorizeRoles("companyManager"), createBill);
router.get("/", protect, authorizeRoles("companyManager", "owner", "buildingManager", "tenant"), getBills);
router.put("/:id/pay", protect, authorizeRoles("tenant"), payBill);
router.put("/:id", protect, authorizeRoles("companyManager"), updateBill);
router.delete("/:id", protect, authorizeRoles("companyManager"), deleteBill);

module.exports = router;