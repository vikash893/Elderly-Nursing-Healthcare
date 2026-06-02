const mongoose = require('mongoose');

const distanceSchema = mongoose.Schema({
    sourceLat: {
        type: String,
        required: true
    },
    sourceLng: {
        type: String,
        required: true
    },
    destLat: {
        type: String,
        required: true
    },
    destLng: {
        type: String,
        required: true
    },
    sourceEmail: {
        type: String,
        required: true
    },
    destinationEmail: {
        type: String,
        required: true
    },
    distance: {
        type: String,
        required: true
    }
})


module.exports = mongoose.model("distance", distanceSchema);