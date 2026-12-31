
const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        name: {
            type: String,
            required: [true, "Lead name is required"],
            trim: true,
        },
        email: {
            type: String,
            lowercase: true,
            trim: true,
        },
        phone: {
            type: String,
            trim: true,
        },
        company: {
            type: String,
            trim: true,
        },
        source: {
            type: String,
            enum: [
                "Website",
                "Referral",
                "LinkedIn",
                "Instagram",
                "Facebook",
                "Other",
            ],
            default: "Other",
        },
        status: {
            type: String,
            enum: [
                "New",
                "Contacted",
                "Qualified",
                "Converted",
                "Lost",
            ],
            default: "New",
        },
        notes: {
            type: String,
            trim: true,
        },
        followUpDate: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Optimize user-specific lead queries
leadSchema.index({ user: 1, createdAt: -1 });

const Lead = mongoose.model("Lead", leadSchema);

module.exports = Lead;
