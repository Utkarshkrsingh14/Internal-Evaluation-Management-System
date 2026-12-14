const express = require('express');
const cors = require('cors');
const serverless = require('serverless-http');
const mongoose = require('mongoose');

const cache = globalThis.__evaluationMongooseCache || {
  promise: null,
};
globalThis.__evaluationMongooseCache = cache;

async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    }).catch((error) => {
      cache.promise = null;
      throw error;
    });
  }

  await cache.promise;
  return mongoose.connection;
}

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'evaluation-api',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'not-connected',
  });
});

const routes = express.Router();
routes.use('/auth', require('../routes/authRoutes'));
routes.use('/users', require('../routes/userRoutes'));
routes.use('/submissions', require('../routes/submissionRoutes'));
routes.use('/evaluations', require('../routes/evaluationRoutes'));
routes.use('/audit', require('../routes/auditRoutes'));

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use('/api', routes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((error, req, res, next) => {
  console.error('API request failed:', error.message);
  res.status(error.status || 500).json({
    message: error.status ? error.message : 'Server error',
  });
});

module.exports = serverless(app);
