import React from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export const WeakTopicsPanel = ({ weakTopics, percentiles }) => {
  const navigate = useNavigate();

  const handleRevise = async (topic) => {
    try {
      const res = await api.post('/session/start', { topic });
      const sessionId = res.data.sessionId;
      navigate(`/quiz?topic=${encodeURIComponent(topic)}&sessionId=${sessionId}`);
    } catch (err) {
      console.error(err);
    }
  };

  if (!weakTopics || weakTopics.length === 0) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-green-200">
        <h3 className="text-lg font-semibold mb-4 text-gray-900">Priority Topics for Revision</h3>
        <div className="flex items-center text-green-700 bg-green-50 p-4 rounded-lg">
          <span className="text-2xl mr-3">🎉</span>
          <div>
            <p className="font-semibold">All topics above 70% — great work!</p>
            <p className="text-sm">Keep up the consistent learning.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold mb-4">Priority Topics for Revision</h3>
      <div className="space-y-6">
        {weakTopics.slice(0, 5).map((topic, index) => {
          const score = topic.avgScore;
          let colorClass = "bg-green-500";
          if (score < 50) colorClass = "bg-red-500";
          else if (score < 70) colorClass = "bg-amber-500";

          const rtRatio = percentiles?.topics?.[topic.topic];

          return (
            <div key={index} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <h4 className="font-medium text-gray-900">{topic.topic}</h4>
                  <p className="text-xs text-gray-500">{topic.attempts} attempts</p>
                </div>
                <span className="text-sm font-semibold text-gray-700">{score.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div 
                  className={`${colorClass} h-2 rounded-full`} 
                  style={{ width: `${score}%` }}
                ></div>
              </div>
              {rtRatio && rtRatio > 1.2 && (
                <p className="text-xs text-amber-600 mb-2 italic">
                  You spent {rtRatio.toFixed(1)}× longer on {topic.topic} than average.
                </p>
              )}
              <button 
                onClick={() => handleRevise(topic.topic)}
                className="text-sm text-indigo-600 font-medium hover:text-indigo-800 flex items-center"
              >
                Revise this topic <span className="ml-1">→</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
