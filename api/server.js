require('dotenv').config();
const express = require('express');
const cors = require('cors');
const serverless = require('serverless-http');
const connectDB = require('../backend/config/db');

// Check required environment variables
const requiredEnvironment = ['MONGO_URI', 'JWT_SECRET', 'SEAL_SECRET', 'ADMIN_CODE'];
const missingEnvironment = requiredEnvironment.filter((key) => !process.env[key]);
if (missingEnvironment.length) {
  console.error(`Missing required environment variables: ${missingEnvironment.join(', ')}`);
}

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

// Connect to MongoDB (runs on each cold start)
connectDB();

// Base route
app.get('/', (req, res) => res.json({ status: 'Evaluation API running on Vercel' }));

// API routes
app.use('/auth', require('../backend/routes/authRoutes'));
app.use('/users', require('../backend/routes/userRoutes'));
app.use('/submissions', require('../backend/routes/submissionRoutes'));
app.use('/evaluations', require('../backend/routes/evaluationRoutes'));
app.use('/audit', require('../backend/routes/auditRoutes'));

// 404 handler
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

// Export serverless function
module.exports = serverless(app);