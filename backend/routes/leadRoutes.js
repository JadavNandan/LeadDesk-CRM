const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateLead = require("../middleware/validateLead");

const {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  getDashboardStats,
  getFollowUps,
} = require("../controllers/leadController");

// All lead routes require authentication
router.use(protect);

router.route("/").post(validateLead, createLead).get(getLeads);

router.get("/stats", getDashboardStats);
router.get("/follow-ups", getFollowUps);

router.route("/:id").get(getLeadById).put(validateLead, updateLead).delete(deleteLead);

module.exports = router;
