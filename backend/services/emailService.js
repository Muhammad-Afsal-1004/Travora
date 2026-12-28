const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})

const sendOTPEmail = async (email, otp) => {
    await transporter.sendMail({
        from: `"Travora" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Your Travora Verification Code',
        html: `
            <div style="font-family: Arial; max-width: 500px; margin: auto; padding: 30px; background: #F5F8F7; border-radius: 12px;">
                <h1 style="color: #173C42; text-align: center;">travora<span style="color:#1D716C">.</span></h1>
                <h2 style="color: #173C42;">Verify your email</h2>
                <p>Use this code to complete your Travora registration.</p>
                <div style="background: white; padding: 20px; text-align: center;">
                    <h1 style="letter-spacing: 10px; color: #1D716C;">${otp}</h1>
                </div>
                <p>This code expires in <b>5 minutes</b>.</p>
                <p style="font-size: 12px;">If you didn't request this code, ignore this email.</p>
            </div>
        `
    })
}

module.exports = { sendOTPEmail }