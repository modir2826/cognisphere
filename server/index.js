require('dotenv').config({ path: '../.env' });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const quizRoutes = require('./routes/quiz');
const sessionRoutes = require('./routes/session');
const cognitiveRoutes = require('./routes/cognitive');
const mentorRoutes = require('./routes/mentor');
const conceptMapRoutes = require('./routes/conceptmap');
const revisionRoutes = require('./routes/revision');
const revisionScheduler = require('./jobs/revisionScheduler');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/session', sessionRoutes);
app.use('/api/cognitive', cognitiveRoutes);
app.use('/api/mentor', mentorRoutes);
app.use('/api/conceptmap', conceptMapRoutes);
app.use('/api/revision', revisionRoutes);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/cognisphere';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    revisionScheduler.startScheduler();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });
