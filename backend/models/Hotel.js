
const mongoose = require('mongoose')

const hotelSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    country: {
        type: String,
        required: true
    },

    city: {
        type: String,
        required: true
    },

    address: {
        type: String,
        required: true
    },

    images: {
        type: [String],
        default: []
    },

    amenities: {
        type: [String],
        default: []
    },

    roomTypes: [{
        name: {
            type: String,
            required: true
        },

        pricePerNight: {
            type: Number,
            required: true,
            min: 0
        },

        capacity: {
            type: Number,
            required: true,
            min: 1
        },

        totalRooms: {
            type: Number,
            required: true,
            min: 0
        }
    }],

    isActive: {
        type: Boolean,
        default: true
    }

}, { timestamps: true })

const Hotel = mongoose.model('Hotel', hotelSchema)

module.exports = Hotel
