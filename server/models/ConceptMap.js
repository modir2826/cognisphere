const mongoose = require('mongoose');

const nodeSchema = new mongoose.Schema({
  id: String,
  label: String,
  topic: String,
  difficulty: String
});

const edgeSchema = new mongoose.Schema({
  source: String,
  target: String
});

const conceptMapSchema = new mongoose.Schema({
  version: { type: String, default: '1.0' },
  nodes: [nodeSchema],
  edges: [edgeSchema]
});

module.exports = mongoose.model('ConceptMap', conceptMapSchema);
