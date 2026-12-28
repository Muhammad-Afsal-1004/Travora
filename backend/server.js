const express = require('express')
const cors = require('cors')
const path = require('path')
require('dotenv').config()

const destinationRoutes = require('./routes/destinationRoutes')
const connectDB = require('./config/db')
const userRoutes = require('./routes/userRoutes')
const hotelRoutes = require('./routes/hotelRoutes')
const bookingRoutes = require('./routes/bookingRoutes')
const reviewRoutes = require('./routes/reviewRoutes')
const otpRoutes = require('./routes/otpRoutes')
const aiRoutes = require('./routes/aiRoutes')
const { router: paymentRoutes, paymentWebhook } = require('./routes/paymentRoutes')

const app = express()

app.use(cors())
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), paymentWebhook)
app.use(express.json())

app.use('/api/destinations', destinationRoutes)
app.use('/api/hotels', hotelRoutes)
app.use('/api/users', userRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/otp', otpRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/payments', paymentRoutes)

// Serve the built React app from the same origin as the APIs.
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist')
app.use(express.static(frontendDist))

app.get('/*splat', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next()
  }

  res.sendFile(path.join(frontendDist, 'index.html'))
})

const startServer = async () => {
  await connectDB()

  const PORT = process.env.PORT || 5000

  app.listen(PORT, () => {
    console.log(`Travora server running on port ${PORT}`)
  })
}

startServer()
