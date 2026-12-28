const mongoose = require('mongoose')

const emailVerificationSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    tokenHash: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true
    }
}, { timestamps: true })

emailVerificationSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
)

const EmailVerification = mongoose.model(
    'EmailVerification',
    emailVerificationSchema
)

module.exports = EmailVerification