const mongoose = require('mongoose')
const Todo = require('./models/Todo')
const { MONGO_URL } = require('../util/config')

let connectionPromise = null

const connectMongo = async () => {
  if (!MONGO_URL) {
    console.log('No MONGO_URL set, MongoDB is disabled')
    return null
  }
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }
  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(MONGO_URL, {
        serverSelectionTimeoutMS: 5000,
      })
      .then((conn) => {
        console.log('Connected to MongoDB')
        return conn
      })
      .catch((err) => {
        console.error('MongoDB connection error:', err.message)
        connectionPromise = null
        return null
      })
  }
  return connectionPromise
}

const isMongoReady = () => mongoose.connection.readyState === 1

const disconnectMongo = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
    connectionPromise = null
  }
}

if (MONGO_URL && !mongoose.connection.readyState) {
  connectMongo()
}

module.exports = {
  Todo,
  connectMongo,
  isMongoReady,
  disconnectMongo,
}
