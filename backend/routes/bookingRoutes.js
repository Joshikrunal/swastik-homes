const express = require("express");
const router = express.Router();

const {
  createBooking,
  getBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
} = require("../controllers/bookingController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Visitor / tenant can create apartment visit request
router.post(
  "/",
  protect,
  authorizeRoles("visitor", "tenant", "companyManager", "buildingManager"),
  createBooking
);

// Role-based list handled inside controller
router.get(
  "/",
  protect,
  authorizeRoles(
    "visitor",
    "tenant",
    "companyManager",
    "buildingOwner",
    "buildingManager"
  ),
  getBookings
);

router.get(
  "/:id",
  protect,
  authorizeRoles(
    "visitor",
    "tenant",
    "companyManager",
    "buildingOwner",
    "buildingManager"
  ),
  getBookingById
);

// Company manager/building manager approve or reject.
// Visitor/tenant can cancel own request.
router.put(
  "/:id",
  protect,
  authorizeRoles("visitor", "tenant", "companyManager", "buildingManager"),
  updateBooking
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("visitor", "tenant", "companyManager", "buildingManager"),
  deleteBooking
);

module.exports = router;