const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true },
  topic: { type: String, required: true },
  questions: [{
    questionId: String,
    questionText: String,
    options: [String],
    correctAnswer: String,
    studentAnswer: String,
    isCorrect: Boolean,
    confidenceRating: Number, // (1–5)
    responseTimeMs: Number,
    flaggedFakeUnderstanding: Boolean // confidenceRating >= 4 AND isCorrect = false
  }],
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  averageConfidence: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
