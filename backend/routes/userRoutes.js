const express = require('express')
const router = express.Router()

const {
    registerUser,
    loginUser,
    getUserProfile,
    getSavedHotels,
    saveHotel,
    unsaveHotel,
    getSavedPlaces,
    savePlace,
    unsavePlace,
} = require('../controllers/userController')

const { protect } = require('../middleware/authMiddleware')

// Registration
router.post('/register', registerUser)

// Login
router.post('/login', loginUser)

// User Profile (Protected)
router.get('/profile', protect, getUserProfile)

router.get('/saved-hotels', protect, getSavedHotels)
router.post('/saved-hotels/:hotelId', protect, saveHotel)
router.delete('/saved-hotels/:hotelId', protect, unsaveHotel)
router.get('/saved-places', protect, getSavedPlaces)
router.post('/saved-places/:slug', protect, savePlace)
router.delete('/saved-places/:slug', protect, unsavePlace)

module.exports = router
