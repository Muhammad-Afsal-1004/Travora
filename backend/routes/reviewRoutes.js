
const express = require('express')
const router = express.Router()

const {
    createReview,
    getReviews,
    updateReview,
    deleteReview
} = require('../controllers/reviewController')

const { protect } = require('../middleware/authMiddleware')
const {
    getDestinationReviews,
    createDestinationReview,
    getAllReviewsForAdmin,
    deleteReviewForAdmin,
} = require('../controllers/destinationReviewController')
const { adminOnly } = require('../middleware/adminMiddleware')

// Submit hotel review (logged-in customer)
router.post('/hotel', protect, createReview)
router.get('/admin/all', protect, adminOnly, getAllReviewsForAdmin)
router.delete('/admin/:kind/:id', protect, adminOnly, deleteReviewForAdmin)
router.get('/destination/:slug', getDestinationReviews)
router.post('/destination/:slug', protect, createDestinationReview)

// Get reviews for a hotel or destination
router.get('/:targetType/:targetId', getReviews)

// Update own review
router.put('/:id', protect, updateReview)

// Delete own review
router.delete('/:id', protect, deleteReview)

module.exports = router
