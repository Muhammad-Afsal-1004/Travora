const crypto = require('crypto')
const express = require('express')
const Booking = require('../models/Booking')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

function configured() {
  const key = process.env.RAZORPAY_KEY_ID || ''
  return Boolean(key && process.env.RAZORPAY_KEY_SECRET &&
    (key.startsWith('rzp_test_') || (key.startsWith('rzp_live_') && process.env.RAZORPAY_LIVE_ENABLED === 'true')))
}

function validSignature(message, signature, secret) {
  if (typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature) || !secret) return false
  const expected = crypto.createHmac('sha256', secret).update(message).digest()
  return crypto.timingSafeEqual(expected, Buffer.from(signature, 'hex'))
}

async function razorpay(path, options = {}) {
  if (!configured()) throw new Error('Razorpay keys are not configured for this mode.')
  const credentials = Buffer.from(process.env.RAZORPAY_KEY_ID + ':' + process.env.RAZORPAY_KEY_SECRET).toString('base64')
  const response = await fetch('https://api.razorpay.com/v1' + path, {
    ...options,
    headers: { Authorization: 'Basic ' + credentials, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error('Razorpay could not complete the request.')
  return response.json()
}

function amountFor(booking) {
  return Math.round(booking.totalPrice * 100)
}

async function recordCapturedPayment(booking, payment) {
  if (!payment || payment.status !== 'captured' || payment.order_id !== booking.razorpayOrderId ||
      payment.currency !== 'INR' || payment.amount !== amountFor(booking)) return false
  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, razorpayOrderId: payment.order_id, bookingStatus: 'Confirmed',
      paymentStatus: { $in: ['Pending', 'Failed', 'Paid'] } },
    { $set: { paymentStatus: 'Paid', razorpayPaymentId: payment.id } },
    { returnDocument: 'after' },
  )
  return Boolean(updated)
}

async function reconcile(booking) {
  if (!booking.razorpayOrderId || booking.paymentStatus === 'Paid') return booking.paymentStatus === 'Paid'
  const result = await razorpay('/orders/' + encodeURIComponent(booking.razorpayOrderId) + '/payments')
  const captured = (result.items || []).find((payment) => payment.status === 'captured')
  return captured ? recordCapturedPayment(booking, captured) : false
}

router.post('/:id/order', protect, async (req, res) => {
  if (!configured()) return res.status(503).json({ message: 'Razorpay test keys are not configured.' })
  let lock
  try {
    let booking = await Booking.findOne({ _id: req.params.id, user: req.user.id })
    if (!booking) return res.status(404).json({ message: 'Booking not found.' })
    if (booking.bookingStatus !== 'Confirmed' || booking.paymentStatus === 'Paid' || booking.paymentStatus === 'Refunded') {
      return res.status(409).json({ message: 'Only confirmed, unpaid bookings can be paid.' })
    }
    const amount = amountFor(booking)
    if (!Number.isSafeInteger(amount) || amount <= 0) return res.status(400).json({ message: 'Invalid booking amount.' })
    if (booking.razorpayOrderId) {
      if (await reconcile(booking)) return res.json({ paid: true })
      return res.json({ keyId: process.env.RAZORPAY_KEY_ID, orderId: booking.razorpayOrderId, amount, currency: 'INR' })
    }
    lock = new Date(Date.now() + 30000)
    booking = await Booking.findOneAndUpdate(
      { _id: booking._id, user: req.user.id, bookingStatus: 'Confirmed', paymentStatus: 'Pending',
        razorpayOrderId: { $exists: false },
        $or: [{ paymentLockUntil: { $exists: false } }, { paymentLockUntil: { $lte: new Date() } }] },
      { $set: { paymentLockUntil: lock } }, { returnDocument: 'after' },
    )
    if (!booking) return res.status(409).json({ message: 'Payment is already being prepared. Please try again.' })
    const order = await razorpay('/orders', {
      method: 'POST',
      body: JSON.stringify({ amount, currency: 'INR', receipt: String(booking._id) }),
    })
    const saved = await Booking.updateOne(
      { _id: booking._id, paymentLockUntil: lock, bookingStatus: 'Confirmed' },
      { $set: { razorpayOrderId: order.id }, $unset: { paymentLockUntil: 1 } },
    )
    if (!saved.modifiedCount) throw new Error('Could not save payment order.')
    return res.json({ keyId: process.env.RAZORPAY_KEY_ID, orderId: order.id, amount, currency: 'INR' })
  } catch (error) {
    return res.status(503).json({ message: 'Could not prepare payment. Please try again.' })
  } finally {
    if (lock) await Booking.updateOne({ _id: req.params.id, user: req.user.id, paymentLockUntil: lock },
      { $unset: { paymentLockUntil: 1 } }).catch(() => {})
  }
})

router.post('/:id/verify', protect, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id })
    const { razorpay_payment_id: paymentId, razorpay_order_id: orderId, razorpay_signature: signature } = req.body
    if (!booking || !booking.razorpayOrderId || orderId !== booking.razorpayOrderId ||
        typeof paymentId !== 'string' || !/^pay_[a-zA-Z0-9]+$/.test(paymentId) ||
        !validSignature(orderId + '|' + paymentId, signature, process.env.RAZORPAY_KEY_SECRET)) {
      return res.status(400).json({ message: 'Payment verification failed.' })
    }
    const payment = await razorpay('/payments/' + encodeURIComponent(paymentId))
    const paid = await recordCapturedPayment(booking, payment)
    return res.json({ paid, message: paid ? 'Payment verified.' : 'Payment is awaiting capture.' })
  } catch (error) {
    return res.status(503).json({ message: 'Could not verify payment. Check its status before trying again.' })
  }
})

router.post('/:id/status', protect, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id })
    if (!booking) return res.status(404).json({ message: 'Booking not found.' })
    const paid = await reconcile(booking)
    return res.json({ paid, message: paid ? 'Payment verified.' : 'No captured payment found yet.' })
  } catch (error) {
    return res.status(503).json({ message: 'Could not check payment status.' })
  }
})

async function paymentWebhook(req, res) {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) return res.sendStatus(503)
  if (!Buffer.isBuffer(req.body) ||
      !validSignature(req.body, req.get('X-Razorpay-Signature'), process.env.RAZORPAY_WEBHOOK_SECRET)) {
    return res.sendStatus(400)
  }
  try {
    const event = JSON.parse(req.body.toString('utf8'))
    if (event.event === 'payment.captured') {
      const payment = event.payload?.payment?.entity
      if (payment?.order_id) {
        const booking = await Booking.findOne({ razorpayOrderId: payment.order_id })
        if (booking) await recordCapturedPayment(booking, payment)
      }
    }
    return res.sendStatus(200)
  } catch (error) {
    return res.sendStatus(500)
  }
}

module.exports = { router, paymentWebhook }

