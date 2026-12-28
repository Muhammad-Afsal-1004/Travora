
const express = require('express')
const router = express.Router()

const {
    createBooking,
    getMyBookings,
    cancelBooking,
    getAllBookings,
    adminUpdateBookingStatus,
} = require('../controllers/bookingController')

const { protect } = require('../middleware/authMiddleware')
const { adminOnly } = require('../middleware/adminMiddleware')

// Create booking
router.post('/', protect, createBooking)

// Get logged-in user's bookings
router.get('/my-bookings', protect, getMyBookings)
router.get('/admin/all', protect, adminOnly, getAllBookings)
router.patch('/admin/:id/status', protect, adminOnly, adminUpdateBookingStatus)

// Cancel booking
router.patch('/:id/cancel', protect, cancelBooking)

module.exports = router
