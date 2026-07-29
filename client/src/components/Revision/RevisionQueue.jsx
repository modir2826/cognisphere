import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { RevisionCard } from './RevisionCard';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const RevisionQueue = ({ userId }) => {
  const [queue, setQueue] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRevisionData = async () => {
      try {
        const [qRes, fRes] = await Promise.all([
          api.get(`/revision/queue/${userId}`),
          api.get(`/revision/forecast/${userId}`)
        ]);
        setQueue(qRes.data.items);
        setForecast(fRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (userId) fetchRevisionData();
  }, [userId]);

  const handleComplete = (id, nextDate) => {
    setQueue(prev => prev.filter(i => i._id !== id));
    // Optionally show a toast "Next review in X days"
    const days = Math.ceil((new Date(nextDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    alert(`Review logged! Next review in ${days} days.`);
  };

  if (loading) return <div className="p-6 text-gray-400">Loading revision queue...</div>;

  const chartData = forecast.map(f => ({
    name: new Date(f.date).toLocaleDateString('en-US', { weekday: 'short' }),
    Items: f.count,
    fullDate: f.date
  }));

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full flex flex-col">
      <h3 className="text-lg font-semibold mb-4 text-gray-900">Spaced Repetition Queue</h3>
      
      <div className="flex-1 overflow-y-auto mb-6 pr-2 space-y-3">
        {queue.length === 0 ? (
          <div className="bg-green-50 text-green-800 p-4 rounded-lg flex items-center space-x-3 border border-green-100">
            <span className="text-2xl">🎉</span>
            <p className="font-medium">You're all caught up for today!</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-2">Due for revision today — {queue.length} items</p>
            {queue.map(item => (
              <RevisionCard key={item._id} item={item} onComplete={handleComplete} />
            ))}
          </>
        )}
      </div>

      <div className="pt-4 border-t border-gray-100">
        <h4 className="text-sm font-medium text-gray-600 mb-4">14-Day Forecast</h4>
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip 
                cursor={{ fill: '#f3f4f6' }}
                contentStyle={{ borderRadius: '8px', fontSize: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="Items" fill="#818cf8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
