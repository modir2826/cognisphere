import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import HeatMap from 'react-heatmap-grid'; // Assuming it installed correctly, or fallback grid

const STATE_COLORS = {
  'Clear Understanding': '#10b981', // green
  'Confusion': '#f59e0b',           // amber
  'Fatigue': '#6366f1',             // indigo
  'Guessing': '#3b82f6',            // blue
  'Overconfidence': '#ef4444',      // red
  'Unknown': '#d1d5db'              // gray
};

export const SessionHeatmap = ({ userId }) => {
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [replayData, setReplayData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get(`/session/history/${userId}`);
        setSessions(res.data);
        if (res.data.length > 0) {
          setSelectedSessionId(res.data[0].sessionId);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (userId) fetchHistory();
  }, [userId]);

  useEffect(() => {
    const fetchReplay = async () => {
      if (!selectedSessionId) return;
      try {
        const res = await api.get(`/session/${selectedSessionId}/replay`);
        setReplayData(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchReplay();
  }, [selectedSessionId]);

  if (loading) return <div className="p-6 text-gray-400">Loading session history...</div>;
  if (sessions.length === 0) return null; // Hide panel if no sessions

  // Prepare heatmap data. react-heatmap-grid expects a 2D array: [Y][X]
  // We'll just have 1 row, and N columns (snapshots).
  let xLabels = [];
  let yLabels = ['Cognitive State'];
  let dataGrid = [[]];
  
  if (replayData && replayData.length > 0) {
    const startTime = replayData[0].timestamp;
    replayData.forEach(snap => {
      const elapsed = Math.round((snap.timestamp - startTime) / 1000);
      xLabels.push(`${elapsed}s`);
      dataGrid[0].push(snap.cognitiveState?.state || 'Unknown');
    });
  }

  // Calculate summary
  const summary = {};
  if (replayData) {
    replayData.forEach(snap => {
      const s = snap.cognitiveState?.state || 'Unknown';
      summary[s] = (summary[s] || 0) + 1;
    });
  }
  const totalSnaps = replayData ? replayData.length : 1;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Session Replay Heatmap</h3>
        <select 
          value={selectedSessionId}
          onChange={(e) => setSelectedSessionId(e.target.value)}
          className="text-sm border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
        >
          {sessions.map(s => (
            <option key={s.sessionId} value={s.sessionId}>
              {new Date(s.startTime).toLocaleDateString()} - {s.topic} ({s.snapshotCount} snaps)
            </option>
          ))}
        </select>
      </div>

      {replayData && replayData.length > 0 ? (
        <>
          <div className="w-full overflow-x-auto pb-4 custom-scrollbar">
            {/* Native react-heatmap-grid has issues with custom colors per cell value dynamically without mapping it to numbers. */}
            {/* For exact color control requested, a custom flex grid is far more robust than the library. */}
            <div className="flex" style={{ minWidth: 'max-content' }}>
              {replayData.map((snap, idx) => {
                const state = snap.cognitiveState?.state || 'Unknown';
                const color = STATE_COLORS[state];
                const elapsed = Math.round((snap.timestamp - replayData[0].timestamp) / 1000);
                
                return (
                  <div 
                    key={idx} 
                    className="group relative cursor-pointer"
                    style={{ width: Math.max(8, 800 / replayData.length) + 'px', height: '40px', backgroundColor: color, borderRight: '1px solid rgba(255,255,255,0.2)' }}
                  >
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-10 w-48 bg-gray-900 text-white text-xs rounded py-2 px-3 shadow-lg pointer-events-none">
                      <div className="font-bold mb-1">{state}</div>
                      <div>Time: {elapsed}s</div>
                      <div>Typing: {snap.typingSpeed?.toFixed(1) || 0} ch/s</div>
                      <div>Pause: {snap.pauseDuration || 0}ms</div>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Axis labels */}
            <div className="flex justify-between text-xs text-gray-400 mt-2">
              <span>Start</span>
              <span>End ({Math.round((replayData[replayData.length-1].timestamp - replayData[0].timestamp) / 1000)}s)</span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-4">
            {Object.keys(summary).map(state => (
              <div key={state} className="flex items-center text-xs">
                <span className="w-3 h-3 rounded-full mr-1.5" style={{ backgroundColor: STATE_COLORS[state] }}></span>
                <span className="text-gray-600">{state}: {Math.round((summary[state] / totalSnaps) * 100)}%</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="h-24 flex items-center justify-center text-gray-400 italic">
          Not enough data in this session.
        </div>
      )}
    </div>
  );
};
