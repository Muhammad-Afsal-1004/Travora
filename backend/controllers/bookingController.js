
const Booking = require('../models/Booking')
const Hotel = require('../models/Hotel')

const bookingValueId = (value) => String(value?._id || value || '')

const bookingCopyKey = (booking) => JSON.stringify([
    bookingValueId(booking.user),
    bookingValueId(booking.hotel),
    booking.roomType,
    new Date(booking.checkIn).toISOString(),
    new Date(booking.checkOut).toISOString(),
    Number(booking.numberOfRooms),
    Number(booking.numberOfGuests),
])

// Older versions could save the same request twice. Keep only one copy in lists,
// preferring Confirmed, then Pending, and then the most recently created copy.
const removeDuplicateBookingCopies = (bookings) => {
    const result = []
    const indexesByKey = new Map()
    const priority = { Cancelled: 0, Completed: 1, Pending: 2, Confirmed: 3 }

    for (const booking of bookings) {
        const key = bookingCopyKey(booking)
        const existingIndex = indexesByKey.get(key)
        if (existingIndex === undefined) {
            indexesByKey.set(key, result.length)
            result.push(booking)
            continue
        }

        const existing = result[existingIndex]
        const currentPriority = priority[booking.bookingStatus] ?? 0
        const existingPriority = priority[existing.bookingStatus] ?? 0
        if (currentPriority > existingPriority || (
            currentPriority === existingPriority && new Date(booking.createdAt) > new Date(existing.createdAt)
        )) {
            result[existingIndex] = booking
        }
    }

    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

// CREATE HOTEL BOOKING
const createBooking = async (req, res) => {
    try {
        const {
            hotelId,
            roomType,
            checkIn,
            checkOut,
            numberOfRooms,
            numberOfGuests
        } = req.body

        // Validate required fields
        if (
            !hotelId ||
            !roomType ||
            !checkIn ||
            !checkOut ||
            !numberOfRooms ||
            !numberOfGuests
        ) {
            return res.status(400).json({
                message: 'Please provide all booking details'
            })
        }

        // Validate numbers
        if (
            !Number.isInteger(numberOfRooms) ||
            !Number.isInteger(numberOfGuests) ||
            numberOfRooms < 1 ||
            numberOfGuests < 1
        ) {
            return res.status(400).json({
                message: 'Invalid room or guest count'
            })
        }

        // Validate dates
        const startDate = new Date(checkIn)
        const endDate = new Date(checkOut)

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            endDate <= startDate
        ) {
            return res.status(400).json({
                message: 'Please provide valid check-in and check-out dates'
            })
        }

        if (startDate < new Date()) {
            return res.status(400).json({
                message: 'Check-in date cannot be in the past'
            })
        }

        // Find hotel
        const hotel = await Hotel.findOne({
            _id: hotelId,
            isActive: true
        })

        if (!hotel) {
            return res.status(404).json({
                message: 'Hotel not found'
            })
        }

        // Find selected room type
        const selectedRoom = hotel.roomTypes.find(
            room => room.name === roomType
        )

        if (!selectedRoom) {
            return res.status(404).json({
                message: 'Selected room type not found'
            })
        }

        const duplicateRequest = await Booking.findOne({
            user: req.user.id,
            hotel: hotelId,
            roomType,
            checkIn: startDate,
            checkOut: endDate,
            numberOfRooms,
            numberOfGuests,
            bookingStatus: { $in: ['Pending', 'Confirmed'] }
        })

        if (duplicateRequest) {
            return res.status(409).json({
                message: `You already have a ${duplicateRequest.bookingStatus.toLowerCase()} request for these hotel dates and room details.`,
                booking: duplicateRequest
            })
        }

        // Check guest capacity
        const maximumGuests =
            selectedRoom.capacity * numberOfRooms

        if (numberOfGuests > maximumGuests) {
            return res.status(400).json({
                message: `Maximum capacity is ${maximumGuests} guests`
            })
        }

        // Find overlapping bookings
        const overlappingBookings = await Booking.find({
            hotel: hotelId,
            roomType,
            bookingStatus: { $in: ['Pending', 'Confirmed'] },
            checkIn: { $lt: endDate },
            checkOut: { $gt: startDate }
        })

        // Calculate already booked rooms
        const uniqueOverlappingBookings = removeDuplicateBookingCopies(overlappingBookings)
        const bookedRooms = uniqueOverlappingBookings.reduce(
            (total, booking) => total + booking.numberOfRooms,
            0
        )

        const availableRooms =
            selectedRoom.totalRooms - bookedRooms

        if (numberOfRooms > availableRooms) {
            return res.status(400).json({
                message: 'Not enough rooms available for these dates',
                availableRooms: Math.max(0, availableRooms)
            })
        }

        // Calculate price on the server
        const totalNights = Math.ceil(
            (endDate - startDate) / (1000 * 60 * 60 * 24)
        )

        const pricePerNight = selectedRoom.pricePerNight

        const totalPrice =
            pricePerNight * totalNights * numberOfRooms

        // Create booking
        const booking = await Booking.create({
            user: req.user.id,
            hotel: hotelId,
            roomType,
            checkIn: startDate,
            checkOut: endDate,
            numberOfRooms,
            numberOfGuests,
            pricePerNight,
            totalNights,
            totalPrice
        })

        res.status(201).json({
            message: 'Booking created successfully',
            booking
        })

    } catch (error) {
        res.status(500).json({
            message: 'Booking failed',
            error: error.message
        })
    }
}

// GET MY BOOKINGS
const getMyBookings = async (req, res) => {
    try {
        const foundBookings = await Booking.find({
            user: req.user.id
        })
            .populate('hotel', 'name city country images')
            .sort({ createdAt: -1 })
        const bookings = removeDuplicateBookingCopies(foundBookings)

        res.status(200).json({
            count: bookings.length,
            bookings
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch bookings',
            error: error.message
        })
    }
}

// CANCEL MY BOOKING
const cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findOne({
            _id: req.params.id,
            user: req.user.id
        })

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found'
            })
        }

        if (
            booking.bookingStatus === 'Cancelled' ||
            booking.bookingStatus === 'Completed'
        ) {
            return res.status(400).json({
                message: 'This booking cannot be cancelled'
            })
        }

        const cancelled = await Booking.findOneAndUpdate({
            _id: booking._id,
            user: req.user.id,
            bookingStatus: { $in: ['Pending', 'Confirmed'] },
            razorpayOrderId: { $exists: false },
            $or: [{ paymentLockUntil: { $exists: false } }, { paymentLockUntil: { $lte: new Date() } }],
        }, { $set: { bookingStatus: 'Cancelled' } }, { returnDocument: 'after' })
        if (!cancelled) {
            return res.status(409).json({ message: 'Payment has started for this booking. Contact the administrator about cancellation or a refund.' })
        }

        res.status(200).json({
            message: 'Booking cancelled successfully',
            booking: cancelled
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to cancel booking',
            error: error.message
        })
    }
}

// Admin: review every booking request and update its Travora status.
const getAllBookings = async (req, res) => {
    try {
        const foundBookings = await Booking.find()
            .populate('user', 'name email')
            .populate('hotel', 'name city country')
            .sort({ createdAt: -1 })
        const bookings = removeDuplicateBookingCopies(foundBookings)
        res.status(200).json({ count: bookings.length, bookings })
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch booking requests', error: error.message })
    }
}

const adminUpdateBookingStatus = async (req, res) => {
    try {
        const allowedStatuses = ['Pending', 'Confirmed', 'Cancelled', 'Completed']
        const { bookingStatus } = req.body
        if (!allowedStatuses.includes(bookingStatus)) {
            return res.status(400).json({ message: 'Choose a valid request status.' })
        }

        const originalBooking = await Booking.findById(req.params.id)
        if (!originalBooking) return res.status(404).json({ message: 'Booking request not found.' })
        const hasPayment = Boolean(originalBooking.razorpayOrderId || originalBooking.paymentStatus === 'Paid')
        const locked = await Booking.exists({ _id: originalBooking._id, paymentLockUntil: { $gt: new Date() } })
        if (locked || (hasPayment && bookingStatus !== 'Confirmed' &&
            !(bookingStatus === 'Completed' && originalBooking.paymentStatus === 'Paid'))) {
            return res.status(409).json({ message: 'Resolve the payment before changing this booking status.' })
        }

        const duplicateFilter = {
            user: originalBooking.user,
            hotel: originalBooking.hotel,
            roomType: originalBooking.roomType,
            checkIn: originalBooking.checkIn,
            checkOut: originalBooking.checkOut,
            numberOfRooms: originalBooking.numberOfRooms,
            numberOfGuests: originalBooking.numberOfGuests,
            $or: [
                { bookingStatus: { $in: ['Pending', 'Confirmed', 'Cancelled'] } },
                { _id: originalBooking._id },
            ],
        }
        if (bookingStatus !== 'Confirmed') {
            const safeToChange = {
                razorpayOrderId: { $exists: false },
                $or: [{ paymentLockUntil: { $exists: false } }, { paymentLockUntil: { $lte: new Date() } }],
            }
            duplicateFilter.$and = [{
                $or: bookingStatus === 'Completed'
                    ? [safeToChange, { paymentStatus: 'Paid' }]
                    : [safeToChange],
            }]
        }
        await Booking.updateMany(duplicateFilter, { $set: { bookingStatus } })
        const booking = await Booking.findById(originalBooking._id)
            .populate('user', 'name email')
            .populate('hotel', 'name city country')

        if (!booking) return res.status(404).json({ message: 'Booking request not found.' })
        res.status(200).json({ message: 'Booking request status updated.', booking })
    } catch (error) {
        res.status(500).json({ message: 'Could not update booking request.', error: error.message })
    }
}

module.exports = {
    createBooking,
    getMyBookings,
    cancelBooking,
    getAllBookings,
    adminUpdateBookingStatus,
}
