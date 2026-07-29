import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceArea } from 'recharts';

export const ConfidenceAccuracyChart = ({ attemptHistory }) => {
  if (!attemptHistory || attemptHistory.length === 0) return null;

  // Normalize score to 1-5 scale for overlay
  const data = attemptHistory.map(a => ({
    name: `Attempt ${a.attemptNum}`,
    Confidence: parseFloat(a.averageConfidence.toFixed(2)),
    AccuracyNormalized: parseFloat(((a.scorePercentage / 100) * 4 + 1).toFixed(2)), // 0-100 to 1-5
    ScoreRaw: a.scorePercentage
  }));

  // Find areas where confidence > accuracy by 0.8
  const overconfidentAreas = [];
  data.forEach((d, index) => {
    if (d.Confidence - d.AccuracyNormalized > 0.8) {
      overconfidentAreas.push(index);
    }
  });

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold mb-4">Confidence vs. Accuracy</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis domain={[1, 5]} tick={{ fontSize: 12 }} />
            <Tooltip 
              formatter={(value, name, props) => {
                if (name === 'AccuracyNormalized') return [`${props.payload.ScoreRaw}%`, 'Accuracy'];
                return [value, name];
              }}
            />
            <Legend />
            {/* Shade overconfident areas */}
            {overconfidentAreas.map((idx) => {
              const start = Math.max(0, idx - 0.5);
              const end = Math.min(data.length - 1, idx + 0.5);
              return (
                <ReferenceArea 
                  key={idx}
                  x1={data[Math.floor(start)]?.name} 
                  x2={data[Math.ceil(end)]?.name} 
                  fill="#fee2e2" 
                  fillOpacity={0.5} 
                />
              );
            })}
            <Line type="monotone" dataKey="Confidence" stroke="#6366f1" strokeWidth={2} activeDot={{ r: 8 }} />
            <Line type="monotone" dataKey="AccuracyNormalized" name="Accuracy" stroke="#10b981" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
