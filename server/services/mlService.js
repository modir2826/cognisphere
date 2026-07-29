const axios = require('axios');

const ML_SERVICE_URL = 'http://localhost:8000';

const DEFAULT_STATE = {
  state: 'Unknown',
  state_id: -1,
  confidence: 0,
  probabilities: {}
};

exports.predictCognitiveState = async (snapshot) => {
  try {
    const res = await axios.post(`${ML_SERVICE_URL}/predict`, { snapshot, model: 'rf' }, { timeout: 2000 });
    return res.data;
  } catch (err) {
    console.error('ML Service predict failed:', err.message);
    return DEFAULT_STATE;
  }
};

exports.predictBatch = async (snapshots) => {
  try {
    const res = await axios.post(`${ML_SERVICE_URL}/predict-batch`, { snapshots, model: 'rf' }, { timeout: 5000 });
    return res.data.predictions;
  } catch (err) {
    console.error('ML Service predict-batch failed:', err.message);
    return snapshots.map(() => DEFAULT_STATE);
  }
};
