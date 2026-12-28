
const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        default: ''
    },

    savedHotels: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Hotel',
}],

    savedPlaces: [{
        type: String,
        trim: true,
        lowercase: true,
    }],

    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    }

}, { timestamps: true })

const User = mongoose.model('User', userSchema)

module.exports = User
