const express = require('express');
const mongoose = require('mongoose');
const { Todo } = require('../mongo');
const redis = require('../redis');
const router = express.Router();

const MAX_TODO_TEXT_LENGTH = 500;

const validateTodoText = (value) => {
  if (typeof value !== 'string') {
    return { error: 'Todo text must be a string' };
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return { error: 'Todo text cannot be empty' };
  }
  if (trimmed.length > MAX_TODO_TEXT_LENGTH) {
    return { error: `Todo text must be at most ${MAX_TODO_TEXT_LENGTH} characters` };
  }
  return { value: trimmed };
};

/* GET todos listing. */
router.get('/', async (_, res) => {
  const todos = await Todo.find({});
  res.send(todos);
});

/* POST todo to listing. */
router.post('/', async (req, res) => {
  const body = req.body || {};
  const textResult = validateTodoText(body.text);
  if (textResult.error) {
    return res.status(400).json({ error: textResult.error });
  }

  if (body.done !== undefined && typeof body.done !== 'boolean') {
    return res.status(400).json({ error: 'Todo done field must be a boolean' });
  }

  const todo = await Todo.create({
    text: textResult.value,
    done: body.done ?? false,
  });

  const added = await redis.get('added_todos');
  const nextCount = (Number.isFinite(Number(added)) ? Number(added) : 0) + 1;
  await redis.set('added_todos', nextCount);

  res.send(todo);
});

const singleRouter = express.Router();

const findByIdMiddleware = async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid todo id' });
  }

  req.todo = await Todo.findById(id);
  if (!req.todo) return res.sendStatus(404);

  next();
};

/* DELETE todo. */
singleRouter.delete('/', async (req, res) => {
  await req.todo.deleteOne();
  res.sendStatus(200);
});

/* GET todo. */
singleRouter.get('/', async (req, res) => {
  res.send(req.todo);
});

/* PUT todo. */
singleRouter.put('/', async (req, res) => {
  const body = req.body || {};
  const hasText = body.text !== undefined;
  const hasDone = body.done !== undefined;

  if (!hasText && !hasDone) {
    return res.status(400).json({ error: 'Provide text or done to update' });
  }

  if (hasText) {
    const textResult = validateTodoText(body.text);
    if (textResult.error) {
      return res.status(400).json({ error: textResult.error });
    }
    req.todo.text = textResult.value;
  }

  if (hasDone) {
    if (typeof body.done !== 'boolean') {
      return res.status(400).json({ error: 'Todo done field must be a boolean' });
    }
    req.todo.done = body.done;
  }

  await req.todo.save();
  res.send(req.todo);
});

router.use('/:id', findByIdMiddleware, singleRouter);

module.exports = router;
