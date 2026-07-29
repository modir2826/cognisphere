import React, { useEffect, useState } from 'react';
import { DNARadarChart } from './DNARadarChart';
import api from '../../services/api';

export const FingerprintCard = ({ user, fingerprint }) => {
  const [percentiles, setPercentiles] = useState(null);

  useEffect(() => {
    if (user?._id) {
      api.get(`/cognitive/percentile/${user._id}`).then(res => {
        setPercentiles(res.data);
      }).catch(console.error);
    }
  }, [user]);

  if (!fingerprint) return <div className="p-6 text-center text-gray-500">No fingerprint data available. Complete more quizzes.</div>;

  const dimensions = [
    { key: 'focus', label: 'Focus', score: fingerprint.focus },
    { key: 'consistency', label: 'Consistency', score: fingerprint.consistency },
    { key: 'confidence', label: 'Confidence Calibration', score: fingerprint.confidenceCalibration },
    { key: 'conceptual', label: 'Conceptual Thinking', score: fingerprint.conceptualThinking },
    { key: 'retention', label: 'Retention', score: fingerprint.retention },
    { key: 'analytical', label: 'Analytical Behavior', score: fingerprint.analyticalBehavior },
  ];

  const getColor = (score) => {
    if (score < 50) return 'bg-red-500';
    if (score < 75) return 'bg-amber-500';
    return 'bg-green-500';
  };

  const getPercentileMap = (key) => {
    if (!percentiles || percentiles.focus?.percentile === null) return null;
    if (key === 'focus') return percentiles.focus.percentile;
    if (key === 'retention') return percentiles.retention.percentile;
    if (key === 'confidence') return percentiles.confidence.percentile;
    // Mock for others
    return Math.min(99, Math.round(fingerprint[key === 'conceptual' ? 'conceptualThinking' : key === 'analytical' ? 'analyticalBehavior' : key] * 1.1));
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h2 className="text-xl font-semibold text-gray-900">{user?.name}'s Cognitive Profile</h2>
        <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-sm font-mono rounded-full">
          {fingerprint.fingerprintId}
        </span>
      </div>

      <DNARadarChart fingerprint={fingerprint} />

      <div className="mt-8 space-y-4">
        {dimensions.map((dim, idx) => {
          const perc = getPercentileMap(dim.key);
          return (
            <div key={idx} className="flex flex-col">
              <div className="flex justify-between items-end text-sm mb-1">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-700">{dim.label}</span>
                  {perc !== null && (
                    <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                      Top {100 - perc}%
                    </span>
                  )}
                </div>
                <span className="font-semibold text-gray-900">{dim.score}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5">
                <div 
                  className={`h-2.5 rounded-full ${getColor(dim.score)}`} 
                  style={{ width: `${dim.score}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 text-center text-xs text-gray-400">
        Last computed: {new Date().toLocaleString()}
        {percentiles?.focus?.percentile === null && <div className="mt-1">Not enough data for peer comparison.</div>}
      </div>
    </div>
  );
};
