
const mongoose = require('mongoose')

const destinationSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    country: {
        type: String,
        required: true
    },

    location: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    image: {
        type: String,
        required: true
    },

    category: {
        type: String,
        enum: ['Beach', 'Mountain', 'City', 'Adventure', 'Nature'],
        default: 'Nature'
    },

    rating: {
        type: Number,
        default: 0
    },

    isFeatured: {
        type: Boolean,
        default: false
    }

}, { timestamps: true })

const Destination = mongoose.model('Destination', destinationSchema)

module.exports = Destination
