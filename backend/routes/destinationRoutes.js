const express = require('express')
const router = express.Router()

const {
    addDestination,
    getDestinations,
    getDestinationById,
    updateDestination,
    deleteDestination
} = require('../controllers/destinationController')

const { protect } = require('../middleware/authMiddleware')
const { adminOnly } = require('../middleware/adminMiddleware')

// Public routes
router.get('/', getDestinations)
router.get('/:id', getDestinationById)

// Admin-only routes
router.post('/', protect, adminOnly, addDestination)
router.put('/:id', protect, adminOnly, updateDestination)
router.delete('/:id', protect, adminOnly, deleteDestination)

module.exports = router