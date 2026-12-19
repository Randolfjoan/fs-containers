const express = require('express');
const router = express.Router();

const configs = require('../util/config')
const { isMongoReady } = require('../mongo')
const redis = require('../redis')

let visits = 0

/* GET index data. */
router.get('/', async (req, res) => {
  visits++

  res.send({
    mongoConfigured: Boolean(configs.MONGO_URL),
    redisConfigured: Boolean(configs.REDIS_URL),
    visits
  });
});

/* GET health check. */
router.get('/health', async (req, res) => {
  const mongoStatus = configs.MONGO_URL
    ? (isMongoReady() ? 'up' : 'down')
    : 'disabled'
  const redisStatus = configs.REDIS_URL
    ? ((await redis.ping()) ? 'up' : 'down')
    : 'disabled'

  const healthy =
    (mongoStatus === 'up' || mongoStatus === 'disabled') &&
    (redisStatus === 'up' || redisStatus === 'disabled')

  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    mongo: mongoStatus,
    redis: redisStatus,
  })
});

/* GET statistics. */
router.get('/statistics', async (req, res) => {
  const added = await redis.get('added_todos')
  const parsed = Number(added)
  res.send({
    added_todos: Number.isFinite(parsed) ? parsed : 0
  });
});

module.exports = router;
