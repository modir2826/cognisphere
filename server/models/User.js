const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  cognitiveProfile: {
    baselineTypingSpeed: { type: Number, default: null },
    averagePauseMs: { type: Number, default: null },
    averageBackspaceRate: { type: Number, default: null }
  }
});

module.exports = mongoose.model('User', userSchema);
