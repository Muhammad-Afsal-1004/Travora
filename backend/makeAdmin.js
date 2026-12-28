require('dotenv').config()
const mongoose = require('mongoose')
const User = require('./models/User')
const connectDB = require('./config/db')

const email = String(process.argv[2] || '').trim().toLowerCase()

async function makeAdmin() {
  if (!email) {
    console.error('Usage: node makeAdmin.js your-registered-email')
    process.exitCode = 1
    return
  }

  try {
    // Reuse the same DNS and TLS settings as the Travora server.
    await connectDB()
    const user = await User.findOneAndUpdate(
      { email },
      { role: 'admin' },
      { returnDocument: 'after' },
    )

    if (!user) {
      console.error('No account found for that email. Register and sign in once first, then run this again.')
      process.exitCode = 1
      return
    }

    console.log(`Admin access enabled for ${user.email}. Sign out and sign in again in Travora.`)
  } catch (error) {
    console.error('Could not enable admin access:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

makeAdmin()
