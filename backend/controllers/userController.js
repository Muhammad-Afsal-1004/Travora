
const User = require('../models/User')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const EmailVerification = require('../models/EmailVerification')

// USER REGISTRATION
const registerUser = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            password,
            verificationToken
        } = req.body

        if (!name || !email || !password || !verificationToken) {
            return res.status(400).json({
                message: 'Please complete email verification and provide all required details.'
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        // Check whether email is already registered
        const existingUser = await User.findOne({
            email: normalizedEmail
        })

        if (existingUser) {
            return res.status(409).json({
                message: 'Email is already registered.'
            })
        }

        // Hash the temporary verification token
        const tokenHash = crypto
            .createHash('sha256')
            .update(verificationToken)
            .digest('hex')

        // Find the matching verification record
        const verification = await EmailVerification.findOne({
            email: normalizedEmail,
            tokenHash,
            expiresAt: { $gt: new Date() }
        })

        if (!verification) {
            return res.status(401).json({
                message: 'Email verification expired or invalid. Please verify again.'
            })
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        // Create user with default user role
        const user = await User.create({
            name,
            email: normalizedEmail,
            phone,
            password: hashedPassword
        })

        // Consume verification token
        await EmailVerification.deleteOne({
            _id: verification._id
        })

        return res.status(201).json({
            message: 'Account created successfully!',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        })

    } catch (error) {
        console.error('Registration error:', error.message)

        return res.status(500).json({
            message: 'Unable to create account.'
        })
    }
}
// USER LOGIN

// GET USER PROFILE
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password')

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        res.status(200).json({
            message: 'Profile fetched successfully',
            user
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch profile',
            error: error.message
        })
    }
}

const getSavedHotels = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .populate({
                path: 'savedHotels',
                match: { isActive: true },
            })
            .select('savedHotels')

        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.status(200).json({ hotels: user.savedHotels || [] })
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch saved hotels',
            error: error.message,
        })
    }
}

const saveHotel = async (req, res) => {
    try {
        const hotelId = req.params.hotelId

        if (!require('mongoose').isValidObjectId(hotelId)) {
            return res.status(400).json({ message: 'Invalid hotel ID' })
        }

        const Hotel = require('../models/Hotel')
        const hotel = await Hotel.findOne({ _id: hotelId, isActive: true })

        if (!hotel) {
            return res.status(404).json({ message: 'Hotel not found' })
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $addToSet: { savedHotels: hotel._id } },
            { new: true },
        )

        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.status(200).json({ message: 'Hotel saved', hotelId: hotel._id })
    } catch (error) {
        res.status(500).json({
            message: 'Failed to save hotel',
            error: error.message,
        })
    }
}

const unsaveHotel = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $pull: { savedHotels: req.params.hotelId } },
            { new: true },
        )

        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.status(200).json({ message: 'Hotel removed from saved hotels' })
    } catch (error) {
        res.status(500).json({
            message: 'Failed to remove saved hotel',
            error: error.message,
        })
    }
}

const getSavedPlaces = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('savedPlaces')
        if (!user) return res.status(404).json({ message: 'User not found' })
        res.status(200).json({ places: user.savedPlaces || [] })
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch saved places', error: error.message })
    }
}

const savePlace = async (req, res) => {
    try {
        const slug = String(req.params.slug || '').trim().toLowerCase()
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
            return res.status(400).json({ message: 'Invalid destination name' })
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $addToSet: { savedPlaces: slug } },
            { returnDocument: 'after' },
        )
        if (!user) return res.status(404).json({ message: 'User not found' })
        res.status(200).json({ message: 'Destination saved', places: user.savedPlaces })
    } catch (error) {
        res.status(500).json({ message: 'Failed to save destination', error: error.message })
    }
}

const unsavePlace = async (req, res) => {
    try {
        const slug = String(req.params.slug || '').trim().toLowerCase()
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $pull: { savedPlaces: slug } },
            { returnDocument: 'after' },
        )
        if (!user) return res.status(404).json({ message: 'User not found' })
        res.status(200).json({ message: 'Destination removed from saved places', places: user.savedPlaces })
    } catch (error) {
        res.status(500).json({ message: 'Failed to remove destination', error: error.message })
    }
}

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            })
        }

        // Find user
        const normalizedEmail = email.trim().toLowerCase()
        const user = await User.findOne({ email: normalizedEmail })

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        // Generate JWT token
        if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured')
}
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        )

        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })

    } catch (error) {
        res.status(500).json({
            message: 'Login failed',
            error: error.message
        })
    }
}

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    getSavedHotels,
    saveHotel,
    unsaveHotel,
    getSavedPlaces,
    savePlace,
    unsavePlace,
}
