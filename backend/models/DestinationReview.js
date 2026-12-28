const mongoose = require('mongoose')

const destinationReviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    destinationSlug: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
    },
    comment: {
        type: String,
        required: true,
        trim: true,
        minlength: 5,
        maxlength: 1000,
    },
}, { timestamps: true })

destinationReviewSchema.index({ user: 1, destinationSlug: 1 }, { unique: true })

module.exports = mongoose.model('DestinationReview', destinationReviewSchema)
