const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
if (!process.env.MONGO_URI) {
  dotenv.config({ path: path.resolve(__dirname, '.env') });
}
require('./utils/network').configureLocalNetwork();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/submissions', require('./routes/submissionRoutes'));
app.use('/api/evaluations', require('./routes/evaluationRoutes'));
app.use('/api/audit', require('./routes/auditRoutes'));

app.use((error, req, res, next) => {
  console.error('API request failed:', error.message);
  res.status(error.status || 500).json({
    message: error.status ? error.message : 'Server error',
  });
});

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI is not configured. Add it to the root .env or backend/.env.');
  process.exit(1);
}

mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 10000,
}).then(() => {
  console.log('DB connected');
  app.listen(process.env.PORT || 5000, () => {
    console.log(`API running on http://localhost:${process.env.PORT || 5000}`);
  });
}).catch((error) => {
  console.error('DB connection failed:', error.message);
  process.exit(1);
});
