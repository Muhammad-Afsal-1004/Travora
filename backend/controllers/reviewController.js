
const Review = require('../models/Review')
const Booking = require('../models/Booking')

// CREATE HOTEL REVIEW
const createReview = async (req, res) => {
    try {
        const { hotelId, rating, comment } = req.body

        if (!hotelId || !rating || !comment) {
            return res.status(400).json({
                message: 'Please provide rating and comment'
            })
        }

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                message: 'Rating must be between 1 and 5'
            })
        }

        if (comment.trim().length < 5) {
            return res.status(400).json({
                message: 'Review must contain at least 5 characters'
            })
        }

        // Check completed hotel booking
        const completedBooking = await Booking.findOne({
            user: req.user.id,
            hotel: hotelId,
            bookingStatus: 'Completed'
        })

        if (!completedBooking) {
            return res.status(403).json({
                message: 'You can review a hotel only after a completed stay'
            })
        }

        // Check duplicate review
        const existingReview = await Review.findOne({
            user: req.user.id,
            targetType: 'Hotel',
            target: hotelId
        })

        if (existingReview) {
            return res.status(409).json({
                message: 'You have already reviewed this hotel'
            })
        }

        const review = await Review.create({
            user: req.user.id,
            targetType: 'Hotel',
            target: hotelId,
            rating,
            comment: comment.trim()
        })

        res.status(201).json({
            message: 'Review submitted successfully',
            review
        })

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'You have already reviewed this hotel'
            })
        }

        res.status(500).json({
            message: 'Failed to submit review',
            error: error.message
        })
    }
}

// GET REVIEWS FOR HOTEL OR DESTINATION
const getReviews = async (req, res) => {
    try {
        const { targetType, targetId } = req.params

        if (!['Hotel', 'Destination'].includes(targetType)) {
            return res.status(400).json({
                message: 'Invalid review target'
            })
        }

        const reviews = await Review.find({
            targetType,
            target: targetId
        })
            .populate('user', 'name')
            .sort({ createdAt: -1 })

        const ratingData = await Review.aggregate([
            {
                $match: {
                    targetType,
                    target: new (require('mongoose').Types.ObjectId)(targetId)
                }
            },
            {
                $group: {
                    _id: null,
                    averageRating: { $avg: '$rating' },
                    totalReviews: { $sum: 1 }
                }
            }
        ])

        const averageRating = ratingData.length
            ? Number(ratingData[0].averageRating.toFixed(1))
            : null

        const totalReviews = ratingData.length
            ? ratingData[0].totalReviews
            : 0

        res.status(200).json({
            averageRating,
            totalReviews,
            reviews
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch reviews',
            error: error.message
        })
    }
}

// UPDATE OWN REVIEW
const updateReview = async (req, res) => {
    try {
        const { rating, comment } = req.body

        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5 ||
            !comment ||
            comment.trim().length < 5
        ) {
            return res.status(400).json({
                message: 'Please provide a valid rating and review'
            })
        }

        const review = await Review.findOne({
            _id: req.params.id,
            user: req.user.id
        })

        if (!review) {
            return res.status(404).json({
                message: 'Review not found'
            })
        }

        review.rating = rating
        review.comment = comment.trim()

        await review.save()

        res.status(200).json({
            message: 'Review updated successfully',
            review
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update review',
            error: error.message
        })
    }
}

// DELETE OWN REVIEW
const deleteReview = async (req, res) => {
    try {
        const review = await Review.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        })

        if (!review) {
            return res.status(404).json({
                message: 'Review not found'
            })
        }

        res.status(200).json({
            message: 'Review deleted successfully'
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete review',
            error: error.message
        })
    }
}

module.exports = {
    createReview,
    getReviews,
    updateReview,
    deleteReview
}
