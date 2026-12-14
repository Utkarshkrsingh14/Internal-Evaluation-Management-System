require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
require('../backend/utils/network').configureLocalNetwork();
const express = require('express');
const cors = require('cors');
const mongoose = require(require.resolve('mongoose', {
  paths: [require('path').resolve(__dirname, '../backend')],
}));

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth', require('../backend/routes/authRoutes'));
app.use('/api/users', require('../backend/routes/userRoutes'));
app.use('/api/submissions', require('../backend/routes/submissionRoutes'));
app.use('/api/evaluations', require('../backend/routes/evaluationRoutes'));
app.use('/api/audit', require('../backend/routes/auditRoutes'));

app.use((error, req, res, next) => {
  console.error('API request failed:', error.message);
  res.status(error.status || 500).json({
    message: error.status ? error.message : 'Server error',
  });
});

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI is not configured. Create .env from .env.example.');
  process.exit(1);
}

// Connect DB FIRST, then start server
mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 10000,
}).then(() => {
  console.log('✅ DB connected');
  app.listen(process.env.PORT || 5000, () => {
    console.log(`✅ API running on http://localhost:${process.env.PORT || 5000}`);
  });
}).catch((err) => {
  console.error('DB connection failed:', err.message);
  process.exit(1);
});   