
const Hotel = require('../models/Hotel')

// ADD HOTEL (Admin)
const addHotel = async (req, res) => {
    try {
        const {
            name,
            description,
            country,
            city,
            address,
            images,
            amenities,
            roomTypes
        } = req.body

        if (
            !name ||
            !description ||
            !country ||
            !city ||
            !address ||
            !Array.isArray(images) ||
            images.length === 0 ||
            images.some((image) => typeof image !== 'string' || !/^https?:\/\//i.test(image.trim())) ||
            !roomTypes ||
            roomTypes.length === 0
        ) {
            return res.status(400).json({
                message: 'Please provide all required hotel details'
            })
        }

        const hotel = await Hotel.create({
            name,
            description,
            country,
            city,
            address,
            images,
            amenities,
            roomTypes
        })

        res.status(201).json({
            message: 'Hotel added successfully',
            hotel
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to add hotel',
            error: error.message
        })
    }
}

// GET ALL HOTELS
const getHotels = async (req, res) => {
    try {
        const hotels = await Hotel.find({ isActive: true })
            .sort({ createdAt: -1 })

        res.status(200).json({
            count: hotels.length,
            hotels
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch hotels',
            error: error.message
        })
    }
}

const getAllHotelsForAdmin = async (req, res) => {
    try {
        const hotels = await Hotel.find().sort({ createdAt: -1 })
        res.status(200).json({ count: hotels.length, hotels })
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch hotels for admin', error: error.message })
    }
}

// GET SINGLE HOTEL
const getHotelById = async (req, res) => {
    try {
        const hotel = await Hotel.findOne({
            _id: req.params.id,
            isActive: true
        })

        if (!hotel) {
            return res.status(404).json({
                message: 'Hotel not found'
            })
        }

        res.status(200).json({ hotel })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch hotel',
            error: error.message
        })
    }
}

// UPDATE HOTEL (Admin)
const updateHotel = async (req, res) => {
    try {
        const hotel = await Hotel.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        )

        if (!hotel) {
            return res.status(404).json({
                message: 'Hotel not found'
            })
        }

        res.status(200).json({
            message: 'Hotel updated successfully',
            hotel
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update hotel',
            error: error.message
        })
    }
}

// DELETE HOTEL (Admin)
const deleteHotel = async (req, res) => {
    try {
        const hotel = await Hotel.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        )

        if (!hotel) {
            return res.status(404).json({
                message: 'Hotel not found'
            })
        }

        res.status(200).json({
            message: 'Hotel deactivated successfully'
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete hotel',
            error: error.message
        })
    }
}

module.exports = {
    addHotel,
    getHotels,
    getAllHotelsForAdmin,
    getHotelById,
    updateHotel,
    deleteHotel
}
