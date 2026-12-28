
const express = require('express')
const router = express.Router()

const {
    addHotel,
    getHotels,
    getAllHotelsForAdmin,
    getHotelById,
    updateHotel,
    deleteHotel
} = require('../controllers/hotelController')

const { protect } = require('../middleware/authMiddleware')
const { adminOnly } = require('../middleware/adminMiddleware')

// Public routes
router.get('/', getHotels)
router.get('/admin/all', protect, adminOnly, getAllHotelsForAdmin)
router.get('/:id', getHotelById)

// Admin-only routes
router.post('/', protect, adminOnly, addHotel)
router.put('/:id', protect, adminOnly, updateHotel)
router.delete('/:id', protect, adminOnly, deleteHotel)

module.exports = router
