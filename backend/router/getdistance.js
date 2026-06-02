const express = require("express");
const User = require("../models/user");
const { getDistance } = require("../utils/locations");

const distancerouter = express.Router();

distancerouter.get("/getallnearest", async (req, res) => {
    try {
        const { email } = req.query;

        if (!email) {
            return res.status(400).json({
                error: "Email is required"
            });
        }

        const currentUser =
            await User.findOne({ email });

        if (!currentUser) {
            return res.status(404).json({
                error: "User not found"
            });
        }

        const helpers = await User.find({
            role: "helper"
        });

        const nearbyHelpers = [];

        for (const helper of helpers) {

            if (
                helper.email ===
                currentUser.email
            ) {
                continue;
            }

            const distance =
                getDistance(
                    Number(currentUser.lat),
                    Number(currentUser.lng),
                    Number(helper.lat),
                    Number(helper.lng)
                );

            if (distance <= 5) {
                nearbyHelpers.push({
                    name: helper.name,
                    email: helper.email,
                    phone: helper.phone,
                    distance:
                        distance.toFixed(2) +
                        " km"
                });
            }
        }

        nearbyHelpers.sort((a, b) =>
            parseFloat(a.distance) -
            parseFloat(b.distance)
        );

        res.status(200).json({
            count: nearbyHelpers.length,
            helpers: nearbyHelpers
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            error: "Internal server error"
        });
    }
});

module.exports = distancerouter;