const MONGO_URL = process.env.MONGO_URL || undefined
const REDIS_URL = process.env.REDIS_URL || undefined
const PORT = process.env.PORT || '3000'
const NODE_ENV = process.env.NODE_ENV || 'development'

module.exports = {
  MONGO_URL,
  REDIS_URL,
  PORT,
  NODE_ENV,
}
