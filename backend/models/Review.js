
const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    targetType: {
        type: String,
        enum: ['Hotel', 'Destination'],
        required: true
    },

    target: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'targetType'
    },

    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },

    comment: {
        type: String,
        required: true,
        trim: true,
        minlength: 5,
        maxlength: 1000
    }

}, { timestamps: true })

// Prevent duplicate reviews by the same user
// for the same hotel or destination.
reviewSchema.index(
    { user: 1, targetType: 1, target: 1 },
    { unique: true }
)

const Review = mongoose.model('Review', reviewSchema)

module.exports = Review
