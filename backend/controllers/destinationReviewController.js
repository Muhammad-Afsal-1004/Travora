const DestinationReview = require('../models/DestinationReview')
const Review = require('../models/Review')

const isValidSlug = (slug) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)

const getDestinationReviews = async (req, res) => {
    try {
        const destinationSlug = String(req.params.slug || '').toLowerCase()
        if (!isValidSlug(destinationSlug)) {
            return res.status(400).json({ message: 'Invalid destination name' })
        }

        const reviews = await DestinationReview.find({ destinationSlug })
            .populate('user', 'name')
            .sort({ createdAt: -1 })

        const averageRating = reviews.length
            ? Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1))
            : null

        return res.status(200).json({ averageRating, totalReviews: reviews.length, reviews })
    } catch (error) {
        return res.status(500).json({ message: 'Could not load destination ratings', error: error.message })
    }
}

const createDestinationReview = async (req, res) => {
    try {
        const destinationSlug = String(req.params.slug || '').toLowerCase()
        const rating = Number(req.body.rating)
        const comment = String(req.body.comment || '').trim()

        if (!isValidSlug(destinationSlug)) {
            return res.status(400).json({ message: 'Invalid destination name' })
        }
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Choose a rating from 1 to 5 stars.' })
        }
        if (comment.length < 5 || comment.length > 1000) {
            return res.status(400).json({ message: 'Write a comment between 5 and 1000 characters.' })
        }

        const review = await DestinationReview.findOneAndUpdate(
            { user: req.user.id, destinationSlug },
            { $set: { rating, comment } },
            { upsert: true, returnDocument: 'after', runValidators: true },
        )
        const savedReview = await review.populate('user', 'name')
        return res.status(201).json({ message: 'Your destination rating and comment were saved.', review: savedReview })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Your review was just updated in another request. Refresh the page and try again.' })
        }
        return res.status(500).json({ message: 'Could not save your review', error: error.message })
    }
}

const getAllReviewsForAdmin = async (req, res) => {
    try {
        const [hotelReviews, legacyDestinationReviews, destinationReviews] = await Promise.all([
            Review.find({ targetType: 'Hotel' }).populate('user', 'name email').populate('target', 'name city country').sort({ createdAt: -1 }),
            Review.find({ targetType: 'Destination' }).populate('user', 'name email').populate('target', 'name country').sort({ createdAt: -1 }),
            DestinationReview.find().populate('user', 'name email').sort({ createdAt: -1 }),
        ])

        const reviews = [
            ...hotelReviews.map((review) => ({
                _id: review._id,
                kind: 'hotel',
                targetName: review.target?.name || 'Hotel listing',
                user: review.user,
                rating: review.rating,
                comment: review.comment,
                createdAt: review.createdAt,
            })),
            ...legacyDestinationReviews.map((review) => ({
                _id: review._id,
                kind: 'legacy-destination',
                targetName: review.target?.name || 'Destination',
                user: review.user,
                rating: review.rating,
                comment: review.comment,
                createdAt: review.createdAt,
            })),
            ...destinationReviews.map((review) => ({
                _id: review._id,
                kind: 'destination',
                targetName: review.destinationSlug,
                user: review.user,
                rating: review.rating,
                comment: review.comment,
                createdAt: review.createdAt,
            })),
        ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

        res.status(200).json({ count: reviews.length, reviews })
    } catch (error) {
        res.status(500).json({ message: 'Could not load reviews for moderation.', error: error.message })
    }
}

const deleteReviewForAdmin = async (req, res) => {
    try {
        const { kind, id } = req.params
        let deleted
        if (kind === 'destination') {
            deleted = await DestinationReview.findByIdAndDelete(id)
        } else if (kind === 'hotel') {
            deleted = await Review.findOneAndDelete({ _id: id, targetType: 'Hotel' })
        } else if (kind === 'legacy-destination') {
            deleted = await Review.findOneAndDelete({ _id: id, targetType: 'Destination' })
        } else {
            return res.status(400).json({ message: 'Unknown review type.' })
        }

        if (!deleted) return res.status(404).json({ message: 'Review not found.' })
        res.status(200).json({ message: 'Review removed.' })
    } catch (error) {
        res.status(500).json({ message: 'Could not remove review.', error: error.message })
    }
}

module.exports = {
    getDestinationReviews,
    createDestinationReview,
    getAllReviewsForAdmin,
    deleteReviewForAdmin,
}
