const parcelEvents = require('../events/parcelEvents')

parcelEvents.on('parcel-booked', async (details) => {
  try {
    const { trackingId, destinationCity, customerEmail } = details
    const startedAt = new Date().toISOString()
    console.log(`[NOTIFY] start ${startedAt} trackingId=${trackingId} email=${customerEmail}`)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    console.log(`[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId} destination=${destinationCity}`)
  } catch (error) {
    console.error(`[NOTIFY] failed ${new Date().toISOString()}: ${error.message}`)
  }
})
