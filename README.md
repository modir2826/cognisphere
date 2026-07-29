# Cognisphere

An AI-powered adaptive learning platform designed to track cognitive states and provide personalized learning paths.

## Features Built
- **Phase 1:** JWT Auth, Behavioral Tracking Hook, Quiz Engine.
- **Phase 2:** Python ML microservice (Random Forest/XGBoost), Adaptive Quiz Logic, Analytics Dashboard.
- **Phase 3:** Concept Dependency Map (D3.js), AI Mentor Assistant (LLM APIs), Spaced Repetition (SM-2), Cognitive DNA Radar, Session Replay Heatmaps, and Cognitive Warmup.

## Tech Stack
- Frontend: React, Tailwind CSS, Recharts, D3.js, Framer Motion
- Backend: Node.js, Express, Mongoose, node-cron
- ML Service: Python, Flask, scikit-learn, XGBoost

## Setup Instructions

### Environment Variables
Server `.env`:
PORT=5000
MONGO_URI=mongodb://localhost:27017/cognisphere
JWT_SECRET=your_secret_key
ANTHROPIC_API_KEY=your_key
OPENAI_API_KEY=your_key

### Running the App
1. Start MongoDB: `mongod`
2. Start ML Service: `cd ml-service && python app.py`
3. Start Node Server: `cd server && npm start`
4. Start React Client: `cd client && npm run dev`
