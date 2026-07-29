import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';

export const WarmupScreen = ({ sessionId, onComplete }) => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [responseTimes, setResponseTimes] = useState([]);
  const [startTime, setStartTime] = useState(Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [baselineResult, setBaselineResult] = useState(null);

  useEffect(() => {
    api.get('/quiz/warmup').then(res => {
      setQuestions(res.data);
      setStartTime(Date.now());
    }).catch(console.error);
  }, []);

  const handleSelect = async (option) => {
    const rt = Date.now() - startTime;
    const newAnswers = [...answers, { questionId: questions[currentIndex].id, selectedOption: option }];
    const newRts = [...responseTimes, rt];

    if (currentIndex < questions.length - 1) {
      setAnswers(newAnswers);
      setResponseTimes(newRts);
      setCurrentIndex(currentIndex + 1);
      setStartTime(Date.now());
    } else {
      // Submit
      setSubmitting(true);
      try {
        const res = await api.post('/quiz/warmup/submit', {
          answers: newAnswers,
          responseTimes: newRts,
          sessionId
        });
        setBaselineResult(res.data);
        setTimeout(() => {
          onComplete(res.data.baselineState);
        }, 3000);
      } catch (err) {
        console.error(err);
        onComplete('Unknown');
      }
    }
  };

  if (questions.length === 0) return <div className="flex h-screen items-center justify-center bg-gray-50 text-gray-500">Warming up your brain...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 text-white text-center">
          <span className="text-4xl block mb-2">🧠</span>
          <h2 className="text-2xl font-bold">Cognitive Warmup</h2>
          <p className="text-indigo-100 text-sm mt-1">Calibrating your baseline state...</p>
        </div>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {!submitting && !baselineResult ? (
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center text-sm font-medium text-gray-400 mb-2">
                  Question {currentIndex + 1} of {questions.length}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 text-center mb-8">
                  {questions[currentIndex].question}
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  {questions[currentIndex].options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelect(opt)}
                      className="w-full py-3 px-4 border-2 border-gray-100 rounded-xl text-gray-700 font-medium hover:border-indigo-500 hover:bg-indigo-50 transition-all focus:outline-none focus:ring-4 focus:ring-indigo-100"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-4 py-8"
              >
                {baselineResult ? (
                  <>
                    <div className="text-5xl mb-4">✅</div>
                    <h3 className="text-xl font-bold text-gray-900">Baseline Calibrated</h3>
                    <p className="text-gray-500 font-medium">Initial State: <span className="text-indigo-600">{baselineResult.baselineState}</span></p>
                    <p className="text-sm text-gray-400 mt-4">Starting your session...</p>
                  </>
                ) : (
                  <div className="animate-pulse text-gray-500">Analyzing your responses...</div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
