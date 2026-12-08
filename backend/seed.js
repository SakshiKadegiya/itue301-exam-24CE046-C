require('dotenv').config()

const connectDatabase = require('./src/config/database')
const Hub = require('./src/models/Hub')

const hubs = [
  { name: 'Ahmedabad Central', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: false },
  { name: 'Rajkot Hub', city: 'Rajkot', pincode: '360001', isOperational: true },
  { name: 'Gandhinagar Hub', city: 'Gandhinagar', pincode: '382010', isOperational: true },
  { name: 'Bhavnagar Hub', city: 'Bhavnagar', pincode: '364001', isOperational: true },
  { name: 'Junagadh Hub', city: 'Junagadh', pincode: '362001', isOperational: true },
  { name: 'Anand Hub', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Vapi Hub', city: 'Vapi', pincode: '396191', isOperational: true },
  { name: 'Bharuch Hub', city: 'Bharuch', pincode: '392001', isOperational: true },
  { name: 'Jamnagar Hub', city: 'Jamnagar', pincode: '361001', isOperational: true },
]

async function seedHubs() {
  await connectDatabase()
  for (const hub of hubs) {
    await Hub.updateOne({ name: hub.name }, { $set: hub }, { upsert: true, runValidators: true })
  }
  console.log(`${hubs.length} SwiftParcel hubs are ready.`)
  process.exit(0)
}

seedHubs().catch((error) => {
  console.error('Unable to seed hubs:', error.message)
  process.exitCode = 1
})
