require('dotenv').config()

const app = require('./src/app')
const connectDatabase = require('./src/config/database')
require('./src/listeners/notificationListener')

const port = process.env.PORT || 5000

connectDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`SwiftParcel API listening on port ${port}`)
    })
  })
  .catch((error) => {
    console.error('Unable to start the API:', error.message)
    process.exitCode = 1
  })
