const mongoose = require('mongoose')
const dns = require('dns')

dns.setServers(['8.8.8.8', '8.8.4.4'])

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      tls: true,
      
    })

    console.log(`MongoDB connected: ${connection.connection.host}`)
  } catch (error) {
    console.error('MongoDB connection failed:', error.name)
    console.error(error.message)

    if (error.reason?.servers) {
      for (const [address, server] of error.reason.servers) {
        console.error(`${address}: ${server.error?.message || 'No detail provided'}`)
      }
    }

    process.exit(1)
  }
}

module.exports = connectDB