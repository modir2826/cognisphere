import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { WarmupScreen } from '../components/Quiz/WarmupScreen';
import { AdaptiveQuizEngine } from '../components/Quiz/AdaptiveQuizEngine';

export const QuizPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const topic = queryParams.get('topic');
  let urlSessionId = queryParams.get('sessionId');

  const [sessionId, setSessionId] = useState(urlSessionId);
  const [warmupComplete, setWarmupComplete] = useState(false);
  const [baselineState, setBaselineState] = useState(null);

  useEffect(() => {
    if (!topic) {
      navigate('/dashboard');
      return;
    }

    if (!sessionId) {
      api.post('/session/start', { topic }).then(res => {
        setSessionId(res.data.sessionId);
        // We don't necessarily need to update URL, keeping it clean
      }).catch(console.error);
    } else {
      // If sessionId was provided (e.g. from Concept Map practice), skip warmup?
      // Let's do warmup anyway if not complete
    }
  }, [topic, sessionId, navigate]);

  if (!sessionId) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Initializing session...</div>;
  }

  if (!warmupComplete) {
    return (
      <WarmupScreen 
        sessionId={sessionId} 
        onComplete={(state) => {
          setBaselineState(state);
          setWarmupComplete(true);
        }} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <AdaptiveQuizEngine topic={topic} sessionId={sessionId} baselineState={baselineState} />
    </div>
  );
};
