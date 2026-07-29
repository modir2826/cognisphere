const mongoose = require('mongoose');

const revisionItemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  conceptId: { type: String, required: true },
  topic: { type: String, required: true },
  questionId: { type: String, required: true },
  interval: { type: Number, default: 1 },
  easeFactor: { type: Number, default: 2.5 },
  repetitions: { type: Number, default: 0 },
  nextReviewDate: { type: Date, required: true },
  lastReviewDate: { type: Date },
  lastScore: { type: Number, enum: [0, 1] },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('RevisionItem', revisionItemSchema);
