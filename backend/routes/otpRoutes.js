const express = require('express')
const router = express.Router()

const {
    sendRegistrationOTP,
    verifyRegistrationOTP
} = require('../controllers/otpController')

// Send registration OTP
router.post('/send', sendRegistrationOTP)

// Verify registration OTP
router.post('/verify', verifyRegistrationOTP)

module.exports = router