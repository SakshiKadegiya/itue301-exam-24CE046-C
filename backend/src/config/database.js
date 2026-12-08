const mongoose = require('mongoose')

async function connectDatabase() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing. Add it to backend/.env before starting the API.')
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing. Add it to backend/.env before starting the API.')
  }
  await mongoose.connect(process.env.MONGO_URI)
  console.log('Connected to MongoDB')
}

module.exports = connectDatabase
