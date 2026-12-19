const redis = require('redis')
const { REDIS_URL } = require('../util/config')

let set
let get
let ping
let isReady
let disconnect

if (!REDIS_URL) {
  let disabledLogged = false
  const redisIsDisabled = () => {
    if (!disabledLogged) {
      console.log('No REDIS_URL set, Redis is disabled')
      disabledLogged = true
    }
    return null
  }
  set = async () => redisIsDisabled()
  get = async () => redisIsDisabled()
  ping = async () => false
  isReady = () => false
  disconnect = async () => {}
} else {
  const client = redis.createClient({
    url: REDIS_URL,
  })

  client.on('error', (err) => console.error('Redis Client Error:', err.message))

  client
    .connect()
    .then(() => {
      console.log('Connected to Redis')
    })
    .catch((err) => {
      console.error('Redis initial connection failed:', err.message)
    })

  const ensureReady = () => client.isReady || client.isOpen

  get = async (...args) => {
    if (!ensureReady()) return null
    try {
      return await client.get(...args)
    } catch (err) {
      console.error('Redis get error:', err.message)
      return null
    }
  }

  set = async (...args) => {
    if (!ensureReady()) return null
    try {
      return await client.set(...args)
    } catch (err) {
      console.error('Redis set error:', err.message)
      return null
    }
  }

  ping = async () => {
    if (!ensureReady()) return false
    try {
      const pong = await client.ping()
      return pong === 'PONG'
    } catch {
      return false
    }
  }

  isReady = () => Boolean(client.isReady)

  disconnect = async () => {
    if (client.isOpen) {
      await client.quit().catch(() => client.disconnect())
    }
  }
}

module.exports = {
  get,
  set,
  ping,
  isReady,
  disconnect,
}
