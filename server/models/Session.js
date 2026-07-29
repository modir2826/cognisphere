const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String, required: true },
  startTime: { type: Date, default: Date.now },
  endTime: { type: Date },
  behavioralLog: [{
    timestamp: Number,
    typingSpeed: Number,       // chars per second
    pauseDuration: Number,     // ms of inactivity
    backspaceCount: Number,
    correctionBursts: Number,  // rapid consecutive backspaces
    tabSwitches: Number
  }],
  rawEvents: [{
    type: { type: String },
    timestamp: Number,
    value: mongoose.Schema.Types.Mixed
  }]
});

module.exports = mongoose.model('Session', sessionSchema);
