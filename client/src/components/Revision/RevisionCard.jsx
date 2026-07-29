import React, { useState } from 'react';
import api from '../../services/api';

export const RevisionCard = ({ item, onComplete }) => {
  const [active, setActive] = useState(false);
  const [answerState, setAnswerState] = useState(null); // 'correct', 'wrong', null
  const [confidence, setConfidence] = useState(3);
  const [submitting, setSubmitting] = useState(false);

  const daysSince = item.lastReviewDate 
    ? Math.floor((Date.now() - new Date(item.lastReviewDate).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await api.post('/revision/complete', {
        revisionItemId: item._id,
        score: answerState === 'correct' ? 1 : 0,
        confidenceRating: confidence
      });
      onComplete(item._id, res.data.nextReviewDate);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (!active) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm flex justify-between items-center">
        <div>
          <div className="flex items-center space-x-2">
            <h4 className="font-semibold text-gray-900">{item.conceptName}</h4>
            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">{item.topic}</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {item.lastReviewDate ? `Last reviewed ${daysSince} days ago` : 'First review'}
          </p>
        </div>
        <button 
          onClick={() => setActive(true)}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          Review now →
        </button>
      </div>
    );
  }

  return (
    <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 shadow-sm space-y-4">
      <div className="flex justify-between items-start">
        <h4 className="font-semibold text-indigo-900">{item.conceptName} Review</h4>
        <button onClick={() => setActive(false)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
      </div>
      
      <div className="bg-white p-3 rounded text-sm text-gray-800 font-medium">
        {item.questionText}
      </div>

      <div className="flex flex-col space-y-3">
        <div className="flex space-x-2">
          <button 
            onClick={() => setAnswerState('wrong')}
            className={`flex-1 py-2 rounded border ${answerState === 'wrong' ? 'bg-red-100 border-red-300 text-red-800' : 'bg-white border-gray-300 text-gray-700'}`}
          >
            I got it wrong
          </button>
          <button 
            onClick={() => setAnswerState('correct')}
            className={`flex-1 py-2 rounded border ${answerState === 'correct' ? 'bg-green-100 border-green-300 text-green-800' : 'bg-white border-gray-300 text-gray-700'}`}
          >
            I got it right
          </button>
        </div>

        {answerState === 'correct' && (
          <div className="space-y-1">
            <label className="text-xs text-gray-600">How confident were you? (1-5)</label>
            <input 
              type="range" min="1" max="5" 
              value={confidence} 
              onChange={e => setConfidence(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="text-center text-sm font-bold text-indigo-600">{confidence}</div>
          </div>
        )}

        <button 
          onClick={handleSubmit}
          disabled={!answerState || submitting}
          className="w-full py-2 bg-indigo-600 text-white rounded font-medium disabled:opacity-50"
        >
          {submitting ? 'Saving...' : 'Submit Review'}
        </button>
      </div>
    </div>
  );
};
