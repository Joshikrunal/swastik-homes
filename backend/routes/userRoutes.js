const express = require("express");
const router = express.Router();

const {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/userController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.post("/", protect, authorizeRoles("companyManager"), createUser);
router.get("/", protect, authorizeRoles("companyManager", "owner"), getUsers);
router.get("/:id", protect, authorizeRoles("companyManager", "owner"), getUserById);
router.put("/:id", protect, authorizeRoles("companyManager"), updateUser);
router.delete("/:id", protect, authorizeRoles("companyManager"), deleteUser);

module.exports = router;