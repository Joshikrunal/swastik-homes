const express = require("express");
const router = express.Router();

const {
  createApartment,
  getApartments,
  getPublicAvailableApartments,
  getApartmentById,
  updateApartment,
  deleteApartment,
} = require("../controllers/apartmentController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Public route: visitors can see available apartments
router.get("/public/available", getPublicAvailableApartments);

// Protected read routes
router.get(
  "/",
  protect,
  authorizeRoles("companyManager", "owner", "buildingManager", "tenant"),
  getApartments
);

router.get(
  "/:id",
  protect,
  authorizeRoles("companyManager", "owner", "buildingManager", "tenant"),
  getApartmentById
);

// Company Manager and Building Manager can create apartment
router.post(
  "/",
  protect,
  authorizeRoles("companyManager", "buildingManager"),
  createApartment
);

// Company Manager and Building Manager can update apartment
router.put(
  "/:id",
  protect,
  authorizeRoles("companyManager", "buildingManager"),
  updateApartment
);

// Only Company Manager can delete apartment
router.delete(
  "/:id",
  protect,
  authorizeRoles("companyManager"),
  deleteApartment
);

module.exports = router;