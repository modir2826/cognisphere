import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const STATE_COLORS = {
  'Clear Understanding': '#10b981',
  'Confusion': '#f59e0b',
  'Fatigue': '#6366f1',
  'Guessing': '#3b82f6',
  'Overconfidence': '#ef4444',
  'Unknown': '#d1d5db'
};

export const CognitiveStateCard = ({ dominantState, stateCounts, avgAccuracy, avgConfidence, fakeUnderstandingCount }) => {
  const data = Object.keys(stateCounts)
    .filter(key => key !== 'Unknown' && stateCounts[key] > 0)
    .map(key => ({
      name: key,
      value: stateCounts[key]
    }));

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold mb-4">Lifetime Cognitive Profile</h3>
      <div className="flex flex-col items-center">
        <div className="h-48 w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                label={false}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={STATE_COLORS[entry.name] || STATE_COLORS['Unknown']} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xs text-gray-500 uppercase tracking-widest">Dominant</span>
            <span className="text-sm font-bold text-gray-900 text-center px-2">{dominantState}</span>
          </div>
        </div>
        
        <div className="w-full grid grid-cols-3 gap-2 mt-4 text-center">
          <div className="bg-gray-50 p-2 rounded-lg">
            <div className="text-xs text-gray-500">Avg Accuracy</div>
            <div className="font-semibold text-gray-900">{avgAccuracy.toFixed(1)}%</div>
          </div>
          <div className="bg-gray-50 p-2 rounded-lg">
            <div className="text-xs text-gray-500">Confidence</div>
            <div className="font-semibold text-gray-900">{avgConfidence.toFixed(1)} / 5</div>
          </div>
          <div className="bg-gray-50 p-2 rounded-lg">
            <div className="text-xs text-gray-500">Fake Flags</div>
            <div className="font-semibold text-red-600">{fakeUnderstandingCount}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
