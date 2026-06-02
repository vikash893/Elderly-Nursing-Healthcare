const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
    {
        patientEmail: {
            type: String,
            required: true
        },

        helperEmail: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "accepted", "rejected"],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Request",
    requestSchema
);