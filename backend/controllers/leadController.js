const mongoose = require("mongoose");
const Lead = require("../models/Lead");

// CREATE LEAD
const createLead = async (req, res) => {
  try {
    const { name, email, phone, company, source, status, notes, followUpDate } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Lead name is required",
      });
    }

    const lead = await Lead.create({
      user: req.user.id,
      name,
      email,
      phone,
      company,
      source,
      status,
      notes,
      followUpDate: followUpDate || null,
    });

    return res.status(201).json({
      success: true,
      message: "Lead created successfully",
      data: lead,
    });
  } catch (error) {
    console.error("Create Lead Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create lead",
    });
  }
};

// GET ALL LEADS
const getLeads = async (req, res) => {
  try {
    const { search, status, source } = req.query;

    const filter = {
      user: req.user.id,
    };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
      ];
    }

    if (status) {
      filter.status = status;
    }

    if (source) {
      filter.source = source;
    }

    const leads = await Lead.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: leads.length,
      leads,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch leads",
    });
  }
};

// GET SINGLE LEAD
const getLeadById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID",
      });
    }

    const lead = await Lead.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: lead,
    });
  } catch (error) {
    console.error("Get Lead Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch lead",
    });
  }
};

// UPDATE LEAD
const updateLead = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID",
      });
    }

    const allowedFields = ["name", "email", "phone", "company", "source", "status", "notes", "followUpDate"];

    const updates = {};

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    });

    if (
      Object.prototype.hasOwnProperty.call(updates, "name") &&
      (typeof updates.name !== "string" || !updates.name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Lead name cannot be empty",
      });
    }

    if (typeof updates.name === "string") {
      updates.name = updates.name.trim();
    }

    const lead = await Lead.findOneAndUpdate(
      {
        _id: id,
        user: req.user.id,
      },
      updates,
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      data: lead,
    });
  } catch (error) {
    // console.error("Update Lead Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update lead",
    });
  }
};

// DELETE LEAD
const deleteLead = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID",
      });
    }

    const lead = await Lead.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lead deleted successfully",
    });
  } catch (error) {
    console.error("Delete Lead Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete lead",
    });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const [totalLeads, newLeads, contactedLeads, qualifiedLeads, convertedLeads, lostLeads, recentLeads] =
      await Promise.all([
        Lead.countDocuments({ user: userId }),
        Lead.countDocuments({ user: userId, status: "New" }),
        Lead.countDocuments({ user: userId, status: "Contacted" }),
        Lead.countDocuments({ user: userId, status: "Qualified" }),
        Lead.countDocuments({ user: userId, status: "Converted" }),
        Lead.countDocuments({ user: userId, status: "Lost" }),
        Lead.find({ user: userId }).sort({ createdAt: -1 }).limit(5).select("name email company status createdAt"),
      ]);

    res.status(200).json({
      success: true,
      stats: {
        totalLeads,
        newLeads,
        contactedLeads,
        qualifiedLeads,
        convertedLeads,
        lostLeads,
      },
      recentLeads,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};

const getFollowUps = async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const endOfNextSevenDays = new Date(endOfToday);
    endOfNextSevenDays.setDate(endOfNextSevenDays.getDate() + 7);

    const leads = await Lead.find({
      user: req.user.id,
      followUpDate: {
        $ne: null,
        $lte: endOfNextSevenDays,
      },
      status: {
        $nin: ["Converted", "Lost"],
      },
    })
      .sort({ followUpDate: 1 })
      .select("name email phone company status followUpDate");

    const overdue = leads.filter((lead) => new Date(lead.followUpDate) < startOfToday);

    const dueToday = leads.filter((lead) => {
      const date = new Date(lead.followUpDate);

      return date >= startOfToday && date <= endOfToday;
    });

    const upcoming = leads.filter((lead) => {
      const date = new Date(lead.followUpDate);

      return date > endOfToday && date <= endOfNextSevenDays;
    });

    res.status(200).json({
      success: true,
      count: leads.length,
      summary: {
        overdue: overdue.length,
        dueToday: dueToday.length,
        upcoming: upcoming.length,
      },
      leads,
    });
  } catch (error) {
    console.error("Follow-ups error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch follow-ups",
    });
  }
};

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  getDashboardStats,
  getFollowUps,
};
