import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';

const STATE_COLORS = {
  'Clear Understanding': '#10b981',
  'Confusion': '#f59e0b',
  'Fatigue': '#6366f1',
  'Guessing': '#3b82f6',
  'Overconfidence': '#ef4444',
  'Unknown': '#d1d5db'
};

export const FocusTimeline = ({ cognitiveStateHistory }) => {
  if (!cognitiveStateHistory || cognitiveStateHistory.length === 0) return null;

  const startTime = cognitiveStateHistory[0].timestamp;
  
  const data = cognitiveStateHistory.map((log) => ({
    timeElapsed: Math.round((log.timestamp - startTime) / 1000), // seconds
    state: log.state,
    value: 1, // Fixed height for timeline visualization
    raw: log
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 shadow-lg rounded-lg text-sm">
          <p className="font-semibold">{data.state}</p>
          <p className="text-gray-500">Elapsed: {data.timeElapsed}s</p>
          <p className="text-gray-500">Confidence: {(data.raw.confidence * 100).toFixed(1)}%</p>
        </div>
      );
    }
    return null;
  };

  const legendPayload = Object.keys(STATE_COLORS).map(key => ({
    value: key,
    type: 'square',
    color: STATE_COLORS[key]
  }));

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold mb-4">Focus & Cognitive State Timeline</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -30, bottom: 0 }} barCategoryGap={1}>
            <XAxis dataKey="timeElapsed" label={{ value: 'Seconds', position: 'insideBottom', offset: -5 }} />
            <YAxis hide domain={[0, 1]} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.1)' }} />
            <Legend payload={legendPayload} wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
            <Bar dataKey="value">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={STATE_COLORS[entry.state] || STATE_COLORS['Unknown']} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
