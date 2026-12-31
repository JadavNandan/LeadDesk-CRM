const validStatuses = ["New", "Contacted", "Qualified", "Converted", "Lost"];
const validSources = ["Website", "Referral", "LinkedIn", "Instagram", "Facebook", "Other"];

const validateLead = (req, res, next) => {
  const { name, email, phone, source, status, followUpDate } = req.body;

  const errors = [];

  // Name validation
  if (req.method === "POST" || name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      errors.push("Lead name is required.");
    }
  }

  // Email validation
  if (email !== undefined && email !== "") {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (typeof email !== "string" || !emailRegex.test(email.trim())) {
      errors.push("Please provide a valid email address.");
    }
  }

  // Phone validation
  if (phone !== undefined && phone !== "") {
    if (typeof phone !== "string" || !/^[0-9+\-\s()]{7,20}$/.test(phone)) {
      errors.push("Please provide a valid phone number.");
    }
  }

  // Source validation
  if (source !== undefined && !validSources.includes(source)) {
    errors.push("Invalid lead source.");
  }

  // Status validation
  if (status !== undefined && !validStatuses.includes(status)) {
    errors.push("Invalid lead status.");
  }

  // Follow-up date validation
  if (
    followUpDate !== undefined &&
    followUpDate !== null &&
    followUpDate !== "" &&
    Number.isNaN(Date.parse(followUpDate))
  ) {
    errors.push("Invalid follow-up date.");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  next();
};

module.exports = validateLead;
