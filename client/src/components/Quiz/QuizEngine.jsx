import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { QuestionCard } from './QuestionCard';
import { useBehaviorTracker } from '../../hooks/useBehaviorTracker';

export const QuizEngine = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const topic = queryParams.get('topic');
  const sessionId = queryParams.get('sessionId');

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [attemptData, setAttemptData] = useState([]); // { questionId, studentAnswer, confidenceRating, responseTimeMs }
  
  // Current question state
  const [currentAnswer, setCurrentAnswer] = useState(null);
  const [confidence, setConfidence] = useState(3);
  const [questionStartTime, setQuestionStartTime] = useState(null);

  // Result state
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // We use a global behavior tracker for the quiz page. The text area is inside the question card, but we could put it here.
  // Actually, we need to send logs every 5s. 
  // Let's attach a global tracker to the window for page-level events, but our hook requires a ref.
  // We'll pass the tracker logic down or just put a scratchpad here.
  const { ref, sessionLog, resetLog } = useBehaviorTracker(sessionId);

  // Post behavior logs every time they accumulate
  useEffect(() => {
    if (sessionLog.length > 0 && sessionId) {
      const logsToPost = [...sessionLog];
      resetLog(); // Clear the local state
      
      // Fire and forget log posting
      logsToPost.forEach(snapshot => {
        api.post('/session/log', { sessionId, snapshot }).catch(console.error);
      });
    }
  }, [sessionLog, sessionId, resetLog]);


  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await api.get(`/quiz/start?topic=${encodeURIComponent(topic)}`);
        setQuestions(res.data);
        setQuestionStartTime(Date.now());
        setLoading(false);
      } catch (err) {
        console.error(err);
      }
    };
    if (topic && sessionId) {
      fetchQuestions();
    } else {
      navigate('/dashboard');
    }
  }, [topic, sessionId, navigate]);

  const handleNext = async () => {
    const responseTimeMs = Date.now() - questionStartTime;
    const currentQ = questions[currentIndex];

    const answerRecord = {
      questionId: currentQ.id,
      studentAnswer: currentAnswer,
      confidenceRating: confidence,
      responseTimeMs
    };

    const newAttemptData = [...attemptData, answerRecord];
    setAttemptData(newAttemptData);

    if (currentIndex < questions.length - 1) {
      // Move to next question
      setCurrentIndex(currentIndex + 1);
      setCurrentAnswer(null);
      setConfidence(3);
      setQuestionStartTime(Date.now());
    } else {
      // Submit quiz
      setSubmitting(true);
      try {
        const res = await api.post('/quiz/submit', {
          sessionId,
          topic,
          attemptData: newAttemptData
        });
        
        // Also end the session to process baselines
        await api.post('/session/end', { sessionId });
        
        setResult(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setSubmitting(false);
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading quiz...</div>;
  }

  if (result) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white p-8 rounded-xl shadow-sm text-center">
          <h2 className="text-3xl font-bold mb-2">Quiz Complete!</h2>
          <div className="text-5xl font-bold text-blue-600 mb-6">
            {result.score} / {result.total}
          </div>
          <p className="text-gray-500 mb-2">Score: {result.percentage}%</p>
          <div className="flex justify-center gap-8 text-sm text-gray-600 mb-8">
            <div>
              <span className="block font-semibold text-gray-900">{result.averageConfidence.toFixed(1)} / 5</span>
              Avg Confidence
            </div>
            <div>
              <span className="block font-semibold text-gray-900">{(result.averageResponseTimeMs / 1000).toFixed(1)}s</span>
              Avg Response Time
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Return to Dashboard
          </button>
        </div>

        {result.fakeUnderstandingFlags > 0 && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start">
            <div className="text-red-500 mr-3">⚠️</div>
            <div>
              <h4 className="text-red-800 font-semibold">Warning: Fake Understanding Detected</h4>
              <p className="text-red-600 text-sm mt-1">
                You rated yourself highly confident (4+) on {result.fakeUnderstandingFlags} question(s) you got wrong. Review those topics carefully.
              </p>
            </div>
          </div>
        )}

        <div className="bg-white p-8 rounded-xl shadow-sm">
          <h3 className="text-xl font-bold mb-6">Detailed Breakdown</h3>
          <div className="space-y-6">
            {result.breakdown.map((item, i) => (
              <div key={i} className={`p-4 rounded-lg border ${item.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                <p className="font-medium mb-3">{item.questionText}</p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 block text-xs uppercase">Your Answer</span>
                    <span className={item.isCorrect ? 'text-green-700 font-medium' : 'text-red-700 font-medium'}>
                      {item.studentAnswer || 'Skipped'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-xs uppercase">Correct Answer</span>
                    <span className="text-gray-900">{item.correctAnswer}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-xs uppercase">Confidence</span>
                    <span className="text-gray-900">{item.confidenceRating} / 5</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-xs uppercase">Time</span>
                    <span className="text-gray-900">{(item.responseTimeMs / 1000).toFixed(1)}s</span>
                  </div>
                </div>
                {item.flaggedFakeUnderstanding && (
                  <div className="mt-3 text-xs font-semibold text-red-600 bg-red-100 px-2 py-1 rounded inline-block">
                    Flagged: High confidence, wrong answer
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <span>{topic}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      <QuestionCard 
        question={questions[currentIndex]}
        currentAnswer={currentAnswer}
        onAnswer={setCurrentAnswer}
        confidence={confidence}
        onConfidenceChange={setConfidence}
        isSubmitting={submitting}
        trackerId={sessionId}
      />
      
      <div className="mt-8 flex justify-end">
        <button
          onClick={handleNext}
          disabled={!currentAnswer || submitting}
          className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {currentIndex === questions.length - 1 ? 'Submit Quiz' : 'Next Question'}
        </button>
      </div>

      <div className="mt-12">
        <label className="text-xs text-gray-400 block mb-1">Global Scratchpad (Required for behavioral tracking)</label>
        <textarea
          ref={ref}
          className="w-full text-sm p-3 border border-gray-200 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
          rows="3"
          placeholder="Use this space to think out loud or type notes..."
        ></textarea>
      </div>
    </div>
  );
};
