const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
delete process.env.MONGO_URL;
delete process.env.REDIS_URL;

const app = require('../app');
const { Todo } = require('../mongo');
const redis = require('../redis');

describe('todo-backend API', () => {
  let server;
  let baseUrl;
  let store = [];
  let redisMap = new Map();

  const origFind = Todo.find;
  const origCreate = Todo.create;
  const origFindById = Todo.findById;
  const origRedisGet = redis.get;
  const origRedisSet = redis.set;

  before(async () => {
    Todo.find = async () => store;
    Todo.create = async ({ text, done }) => {
      const doc = {
        _id: new mongoose.Types.ObjectId().toString(),
        text,
        done: Boolean(done),
        async save() {
          const idx = store.findIndex((t) => t._id === this._id);
          if (idx >= 0) store[idx] = this;
          return this;
        },
        async deleteOne() {
          store = store.filter((t) => t._id !== this._id);
        },
      };
      store.push(doc);
      return doc;
    };
    Todo.findById = async (id) => store.find((t) => t._id === id) || null;
    redis.get = async (key) => (redisMap.has(key) ? redisMap.get(key) : null);
    redis.set = async (key, val) => {
      redisMap.set(key, String(val));
      return 'OK';
    };

    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  beforeEach(() => {
    store = [];
    redisMap = new Map();
  });

  after(async () => {
    Todo.find = origFind;
    Todo.create = origCreate;
    Todo.findById = origFindById;
    redis.get = origRedisGet;
    redis.set = origRedisSet;

    await new Promise((resolve) => server.close(resolve));
  });

  it('disables x-powered-by and avoids leaking connection strings on GET /', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-powered-by'), null);
    const body = await res.json();
    assert.equal(body.mongoConfigured, false);
    assert.equal(body.redisConfigured, false);
    assert.equal(typeof body.visits, 'number');
  });

  it('returns health status on GET /health', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.mongo, 'disabled');
    assert.equal(body.redis, 'disabled');
  });

  it('returns added_todos count on GET /statistics', async () => {
    const initial = await fetch(`${baseUrl}/statistics`);
    assert.equal(initial.status, 200);
    assert.deepEqual(await initial.json(), { added_todos: 0 });

    await fetch(`${baseUrl}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Count me' }),
    });

    const afterPost = await fetch(`${baseUrl}/statistics`);
    assert.deepEqual(await afterPost.json(), { added_todos: 1 });
  });

  it('validates POST /todos payload and creates valid todos', async () => {
    const emptyRes = await fetch(`${baseUrl}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '   ' }),
    });
    assert.equal(emptyRes.status, 400);

    const badDoneRes = await fetch(`${baseUrl}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Valid', done: 'yes' }),
    });
    assert.equal(badDoneRes.status, 400);

    const createRes = await fetch(`${baseUrl}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '  Learn containers  ' }),
    });
    assert.equal(createRes.status, 200);
    const created = await createRes.json();
    assert.equal(created.text, 'Learn containers');
    assert.equal(created.done, false);
    assert.ok(created._id);
  });

  it('handles GET, PUT, DELETE /todos/:id and invalid ObjectId cleanly', async () => {
    const invalidIdRes = await fetch(`${baseUrl}/todos/not-an-object-id`);
    assert.equal(invalidIdRes.status, 400);

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await fetch(`${baseUrl}/todos/${missingId}`);
    assert.equal(notFoundRes.status, 404);

    const createRes = await fetch(`${baseUrl}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Initial task', done: false }),
    });
    const created = await createRes.json();

    const updateRes = await fetch(`${baseUrl}/todos/${created._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Updated task', done: true }),
    });
    assert.equal(updateRes.status, 200);
    const updated = await updateRes.json();
    assert.equal(updated.text, 'Updated task');
    assert.equal(updated.done, true);

    const deleteRes = await fetch(`${baseUrl}/todos/${created._id}`, {
      method: 'DELETE',
    });
    assert.equal(deleteRes.status, 200);

    const listRes = await fetch(`${baseUrl}/todos`);
    assert.deepEqual(await listRes.json(), []);
  });

  it('returns 400 on malformed JSON and 404 on unknown routes', async () => {
    const badJsonRes = await fetch(`${baseUrl}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    assert.equal(badJsonRes.status, 400);

    const unknownRes = await fetch(`${baseUrl}/unknown-route`);
    assert.equal(unknownRes.status, 404);
  });
});
