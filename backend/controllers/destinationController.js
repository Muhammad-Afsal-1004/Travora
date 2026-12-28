
const Destination = require('../models/Destination')

// ADD DESTINATION (Admin)
const addDestination = async (req, res) => {
    try {
        const {
            name,
            country,
            location,
            description,
            image,
            category,
            isFeatured
        } = req.body

        if (!name || !country || !location || !description || !image) {
            return res.status(400).json({
                message: 'Please provide all required destination details'
            })
        }

        const destination = await Destination.create({
            name,
            country,
            location,
            description,
            image,
            category,
            isFeatured
        })

        res.status(201).json({
            message: 'Destination added successfully',
            destination
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to add destination',
            error: error.message
        })
    }
}

// GET ALL DESTINATIONS
const getDestinations = async (req, res) => {
    try {
        const destinations = await Destination.find().sort({ createdAt: -1 })

        res.status(200).json({
            count: destinations.length,
            destinations
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch destinations',
            error: error.message
        })
    }
}

// GET SINGLE DESTINATION
const getDestinationById = async (req, res) => {
    try {
        const destination = await Destination.findById(req.params.id)

        if (!destination) {
            return res.status(404).json({
                message: 'Destination not found'
            })
        }

        res.status(200).json({
            destination
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch destination',
            error: error.message
        })
    }
}

// UPDATE DESTINATION (Admin)
const updateDestination = async (req, res) => {
    try {
        const destination = await Destination.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        )

        if (!destination) {
            return res.status(404).json({
                message: 'Destination not found'
            })
        }

        res.status(200).json({
            message: 'Destination updated successfully',
            destination
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update destination',
            error: error.message
        })
    }
}

// DELETE DESTINATION (Admin)
const deleteDestination = async (req, res) => {
    try {
        const destination = await Destination.findByIdAndDelete(req.params.id)

        if (!destination) {
            return res.status(404).json({
                message: 'Destination not found'
            })
        }

        res.status(200).json({
            message: 'Destination deleted successfully'
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete destination',
            error: error.message
        })
    }
}

module.exports = {
    addDestination,
    getDestinations,
    getDestinationById,
    updateDestination,
    deleteDestination
}
