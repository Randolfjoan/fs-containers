const express = require('express');
const logger = require('morgan');
const cors = require('cors');

const indexRouter = require('./routes/index');
const todosRouter = require('./routes/todos');

const app = express();

app.disable('x-powered-by');
app.use(cors());

if (process.env.NODE_ENV !== 'test') {
  app.use(logger('dev'));
}

app.use(express.json({ limit: '100kb' }));

app.use('/', indexRouter);
app.use('/todos', todosRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }

  console.error('Unhandled backend error:', err);
  return res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
