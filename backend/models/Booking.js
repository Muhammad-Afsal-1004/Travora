
const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    hotel: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hotel',
        required: true
    },

    roomType: {
        type: String,
        required: true
    },

    checkIn: {
        type: Date,
        required: true
    },

    checkOut: {
        type: Date,
        required: true
    },

    numberOfRooms: {
        type: Number,
        required: true,
        min: 1
    },

    numberOfGuests: {
        type: Number,
        required: true,
        min: 1
    },

    pricePerNight: {
        type: Number,
        required: true,
        min: 0
    },

    totalNights: {
        type: Number,
        required: true,
        min: 1
    },

    totalPrice: {
        type: Number,
        required: true,
        min: 0
    },

    bookingStatus: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'],
        default: 'Pending'
    },

    paymentStatus: {
        type: String,
        enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
        default: 'Pending'
    },

    razorpayOrderId: { type: String, unique: true, sparse: true },
    razorpayPaymentId: { type: String, unique: true, sparse: true },
    paymentLockUntil: { type: Date, select: false }

}, { timestamps: true })

const Booking = mongoose.model('Booking', bookingSchema)

module.exports = Booking
