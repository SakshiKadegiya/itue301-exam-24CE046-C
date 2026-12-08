require('dotenv').config()

const connectDatabase = require('./src/config/database')
const Hub = require('./src/models/Hub')

const hubs = [
  { name: 'Ahmedabad Central', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: false },
]

async function seedHubs() {
  await connectDatabase()
  for (const hub of hubs) {
    await Hub.updateOne({ name: hub.name }, { $set: hub }, { upsert: true, runValidators: true })
  }
  console.log('Three SwiftParcel hubs are ready.')
  process.exit(0)
}

seedHubs().catch((error) => {
  console.error('Unable to seed hubs:', error.message)
  process.exitCode = 1
})
