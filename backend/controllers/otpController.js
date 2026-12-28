const crypto = require('crypto')
const bcrypt = require('bcrypt')
const OTP = require('../models/OTP')
const User = require('../models/User')
const { sendOTPEmail } = require('../services/emailService')
const EmailVerification = require('../models/EmailVerification')

// Generate and send registration OTP
const sendRegistrationOTP = async (req, res) => {
    try {
        const { email } = req.body

        if (!email) {
            return res.status(400).json({ message: 'Email is required' })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const existingUser = await User.findOne({ email: normalizedEmail })

        if (existingUser) {
            return res.status(409).json({ message: 'Email is already registered' })
        }

        // Generate a cryptographically secure 6-digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString()

        // Hash OTP before storing it
        const hashedOTP = await bcrypt.hash(otp, 10)

        // Expire exactly 5 minutes after generation
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000)

        // Invalidate previous OTPs for this email
        await OTP.deleteMany({ email: normalizedEmail })

        // Store new OTP
        await OTP.create({
            email: normalizedEmail,
            otp: hashedOTP,
            expiresAt
        })

        try {
            await sendOTPEmail(normalizedEmail, otp)
        } catch (emailError) {
            await OTP.deleteMany({ email: normalizedEmail })
            throw emailError
        }

        return res.status(200).json({
            message: 'Verification code sent to your email',
            expiresIn: 300
        })

    } catch (error) {
        console.error('Send OTP error:', error.message)
        return res.status(500).json({
            message: 'Unable to send verification code'
        })
    }
}


// Verify registration OTP
const verifyRegistrationOTP = async (req, res) => {
    try {
        const { email, otp } = req.body

        if (!email || !otp) {
            return res.status(400).json({
                message: 'Email and OTP are required'
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const otpRecord = await OTP.findOne({
            email: normalizedEmail
        })

        if (!otpRecord) {
            return res.status(400).json({
                message: 'OTP not found. Please request a new one.'
            })
        }

        // Real server-side expiry check
        if (Date.now() >= otpRecord.expiresAt.getTime()) {
            await OTP.deleteOne({ _id: otpRecord._id })

            return res.status(400).json({
                message: 'OTP has expired. Please request a new one.'
            })
        }

        // Check submitted OTP against stored hash
        const isMatch = await bcrypt.compare(
            otp.toString(),
            otpRecord.otp
        )

        if (!isMatch) {
            return res.status(400).json({
                message: 'Incorrect OTP'
            })
        }

        // Generate a secure registration verification token
const verificationToken = crypto.randomBytes(32).toString('hex')

// Hash the token before storing it
const tokenHash = crypto
    .createHash('sha256')
    .update(verificationToken)
    .digest('hex')

// Give the verification token a real 5-minute expiry
const expiresAt = new Date(Date.now() + 5 * 60 * 1000)

// Remove previous verification tokens for this email
await EmailVerification.deleteMany({
    email: normalizedEmail
})

// Store the new verification token
await EmailVerification.create({
    email: normalizedEmail,
    tokenHash,
    expiresAt
})

// Remove the used OTP
await OTP.deleteOne({ _id: otpRecord._id })

return res.status(200).json({
    message: 'Email verified successfully',
    verificationToken,
    expiresIn: 300
})

    } catch (error) {
        console.error('Verify OTP error:', error.message)

        return res.status(500).json({
            message: 'Unable to verify OTP'
        })
    }
}

module.exports = {
    sendRegistrationOTP,
    verifyRegistrationOTP
}