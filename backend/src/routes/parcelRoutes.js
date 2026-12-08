const express = require('express')
const mongoose = require('mongoose')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')
const validateParcel = require('../middleware/validateParcel')
const asyncHandler = require('../middleware/asyncHandler')
const Customer = require('../models/Customer')
const Hub = require('../models/Hub')
const Parcel = require('../models/Parcel')
const parcelEvents = require('../events/parcelEvents')

const router = express.Router()
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

router.post('/', authGuard, authorize('customer'), validateParcel, asyncHandler(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body
  if (!mongoose.isValidObjectId(originHubId)) {
    return res.status(400).json({ success: false, message: 'A valid originHubId is required.' })
  }

  const hub = await Hub.findById(originHubId)
  if (!hub || !hub.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational.' })
  }
  const customer = await Customer.findById(req.user.id)
  if (!customer) return res.status(404).json({ success: false, message: 'Customer not found.' })

  const baseCharge = 50 + 20 * weightKg
  const charge = Math.round(baseCharge * (serviceType === 'express' ? 1.5 : 1))
  const parcel = await Parcel.create({
    trackingId: `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`,
    customerId: req.user.id,
    originHubId,
    destinationCity: destinationCity.trim(),
    weightKg,
    serviceType,
    charge,
  })

  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    customerEmail: customer.email,
  })
  return res.status(201).json({ success: true, parcel })
}))

router.get('/', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  const parcels = await Parcel.find()
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city')
  return res.json({ success: true, parcels })
}))

router.get('/my', authGuard, authorize('customer'), asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city')
  return res.json({ success: true, parcels })
}))

router.patch('/:id/cancel', authGuard, asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id)
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' })
  if (!parcel.customerId.equals(req.user.id)) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own parcels.' })
  }
  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled.' })
  }

  parcel.status = 'cancelled'
  await parcel.save()
  return res.json({ success: true, parcel })
}))

router.patch('/:id/status', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id)
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' })

  const requestedStatus = req.body && req.body.status
  const currentIndex = FLOW.indexOf(parcel.status)
  const nextIndex = FLOW.indexOf(requestedStatus)
  if (currentIndex < 0 || nextIndex !== currentIndex + 1) {
    return res.status(400).json({ success: false, message: 'Parcel status must move forward by one step.' })
  }

  parcel.status = requestedStatus
  await parcel.save()
  await parcel.populate('originHubId', 'name city')
  return res.json({ success: true, parcel })
}))

module.exports = router
