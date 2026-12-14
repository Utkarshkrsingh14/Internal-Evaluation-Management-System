const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const serverless = require('serverless-http');
const mongoose = require(require.resolve('mongoose', {
  paths: [path.resolve(__dirname, '../backend')],
}));

const cache = globalThis.__evaluationMongooseCache || {
  connection: null,
  promise: null,
};
globalThis.__evaluationMongooseCache = cache;

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured');
  }

  if (mongoose.connection.readyState === 1) {
    cache.connection = mongoose.connection;
    return cache.connection;
  }

  if (mongoose.connection.readyState === 0) {
    cache.connection = null;
    cache.promise = null;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    }).then((connection) => {
      cache.connection = connection.connection;
      return cache.connection;
    }).catch((error) => {
      cache.promise = null;
      throw error;
    });
  }

  return cache.promise;
};

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

app.get('/api', (req, res) => res.json({ status: 'Evaluation API running' }));

const apiRoutes = express.Router();

apiRoutes.use('/auth', require('../backend/routes/authRoutes'));
apiRoutes.use('/users', require('../backend/routes/userRoutes'));
apiRoutes.use('/submissions', require('../backend/routes/submissionRoutes'));
apiRoutes.use('/evaluations', require('../backend/routes/evaluationRoutes'));
apiRoutes.use('/audit', require('../backend/routes/auditRoutes'));

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api', apiRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.status ? err.message : 'Server error',
  });
});

const handler = serverless(app);
handler.app = app;
handler.connectDB = connectDB;

module.exports = handler;