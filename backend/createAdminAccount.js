require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const readline = require('readline')
const User = require('./models/User')
const connectDB = require('./config/db')

function askVisible(prompt) {
  return new Promise((resolve) => {
    const input = readline.createInterface({ input: process.stdin, output: process.stdout })
    input.question(prompt, (answer) => {
      input.close()
      resolve(answer)
    })
  })
}

function askHidden(prompt) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
      reject(new Error('Run this directly in PowerShell so the password prompt can stay private.'))
      return
    }

    process.stdout.write(prompt)
    let value = ''
    process.stdin.setEncoding('utf8')
    process.stdin.setRawMode(true)
    process.stdin.resume()

    const onData = (chunk) => {
      for (const character of chunk) {
        if (character === '\u0003') {
          process.stdin.off('data', onData)
          process.stdin.setRawMode(false)
          process.stdout.write('\n')
          reject(new Error('Cancelled.'))
          return
        }
        if (character === '\r' || character === '\n') {
          process.stdin.off('data', onData)
          process.stdin.setRawMode(false)
          process.stdout.write('\n')
          resolve(value)
          return
        }
        if (character === '\u007f' || character === '\b') {
          if (value.length > 0) {
            value = value.slice(0, -1)
            process.stdout.write('\b \b')
          }
        } else if (character >= ' ') {
          value += character
          process.stdout.write('*')
        }
      }
    }

    process.stdin.on('data', onData)
  })
}

async function createAdminAccount() {
  try {
    const email = (await askVisible('Admin email: ')).trim().toLowerCase()
    const password = await askHidden('Admin password (hidden): ')

    if (!email || !email.includes('@')) throw new Error('Enter a valid email address.')
    if (password.length < 8) throw new Error('Use a password with at least 8 characters.')

    await connectDB()
    const existingUser = await User.findOne({ email }).select('_id')
    if (existingUser) {
      throw new Error('That email already has a Travora account. Use node makeAdmin.js with that email instead.')
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    await User.create({
      name: 'Travora Admin',
      email,
      password: hashedPassword,
      role: 'admin',
    })

    console.log('Admin account created. Sign in to Travora with that email and password.')
  } catch (error) {
    console.error('Could not create admin account:', error.message)
    process.exitCode = 1
  } finally {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect()
  }
}

createAdminAccount()
